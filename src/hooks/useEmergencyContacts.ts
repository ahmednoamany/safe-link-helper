import { useCallback, useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client-safe';
import { useToast } from '@/hooks/use-toast';
import { EmergencyContact } from '@/context/AppContext';

export const useEmergencyContacts = () => {
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const loadContacts = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) {
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('emergency_contacts')
      .select('*')
      .eq('user_id', session.user.id)
      .order('priority', { ascending: true });

    if (error) {
      console.error('Error loading contacts:', error);
    } else if (data) {
      setContacts(data.map(c => ({
        id: c.id,
        name: c.name,
        relationship: c.relationship,
        phone: c.phone,
        avatar: c.avatar || '',
        isPrimary: c.is_primary || false,
        priority: c.priority || 1,
      })));
    }
    setLoading(false);
  }, []);

  const addContact = useCallback(async (contact: Omit<EmergencyContact, 'id'>) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return null;

    const { data, error } = await supabase
      .from('emergency_contacts')
      .insert({
        user_id: session.user.id,
        name: contact.name,
        relationship: contact.relationship,
        phone: contact.phone,
        avatar: contact.avatar,
        is_primary: contact.isPrimary,
        priority: contact.priority,
      })
      .select()
      .single();

    if (error) {
      console.error('Error adding contact:', error);
      toast({
        title: "خطأ",
        description: "فشل في إضافة جهة الاتصال",
        variant: "destructive",
      });
      return null;
    }

    if (data) {
      const newContact: EmergencyContact = {
        id: data.id,
        name: data.name,
        relationship: data.relationship,
        phone: data.phone,
        avatar: data.avatar || '',
        isPrimary: data.is_primary || false,
        priority: data.priority || 1,
      };
      setContacts(prev => [...prev, newContact]);
      return newContact;
    }
    return null;
  }, [toast]);

  const replaceAllContacts = useCallback(async (newContacts: Omit<EmergencyContact, 'id'>[]) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return false;

    // 1) Delete existing contacts for the user
    const { error: deleteError } = await supabase
      .from('emergency_contacts')
      .delete()
      .eq('user_id', session.user.id);

    if (deleteError) {
      console.error('Error deleting contacts:', deleteError);
      toast({
        title: "خطأ",
        description: "فشل في حذف جهات الاتصال القديمة",
        variant: "destructive",
      });
      return false;
    }

    // 2) Insert new contacts (if any)
    if (newContacts.length === 0) {
      setContacts([]);
      return true;
    }

    const payload = newContacts.map((c) => ({
      user_id: session.user.id,
      name: c.name,
      relationship: c.relationship,
      phone: c.phone,
      avatar: c.avatar,
      is_primary: c.isPrimary,
      priority: c.priority,
    }));

    const { data, error: insertError } = await supabase
      .from('emergency_contacts')
      .insert(payload)
      .select('*')
      .order('priority', { ascending: true });

    if (insertError) {
      console.error('Error inserting contacts:', insertError);
      toast({
        title: "خطأ",
        description: "فشل في إضافة جهات الاتصال الجديدة",
        variant: "destructive",
      });
      return false;
    }

    setContacts(
      (data ?? []).map((c) => ({
        id: c.id,
        name: c.name,
        relationship: c.relationship,
        phone: c.phone,
        avatar: c.avatar || '',
        isPrimary: c.is_primary || false,
        priority: c.priority || 1,
      }))
    );

    return true;
  }, [toast]);

  const deleteContact = useCallback(async (id: string) => {
    const { error } = await supabase
      .from('emergency_contacts')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting contact:', error);
      toast({
        title: "خطأ",
        description: "فشل في حذف جهة الاتصال",
        variant: "destructive",
      });
      return false;
    }

    setContacts(prev => prev.filter(c => c.id !== id));
    return true;
  }, [toast]);

  const updateContact = useCallback(async (id: string, updates: Partial<EmergencyContact>) => {
    const dbUpdates: Record<string, any> = {};
    if (updates.name !== undefined) dbUpdates.name = updates.name;
    if (updates.relationship !== undefined) dbUpdates.relationship = updates.relationship;
    if (updates.phone !== undefined) dbUpdates.phone = updates.phone;
    if (updates.avatar !== undefined) dbUpdates.avatar = updates.avatar;
    if (updates.isPrimary !== undefined) dbUpdates.is_primary = updates.isPrimary;
    if (updates.priority !== undefined) dbUpdates.priority = updates.priority;

    const { error } = await supabase
      .from('emergency_contacts')
      .update(dbUpdates)
      .eq('id', id);

    if (error) {
      console.error('Error updating contact:', error);
      return false;
    }

    setContacts(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
    return true;
  }, []);

  const setPrimaryContact = useCallback(async (id: string) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return false;

    // Reset all to non-primary first
    await supabase
      .from('emergency_contacts')
      .update({ is_primary: false })
      .eq('user_id', session.user.id);

    // Set the new primary
    const { error } = await supabase
      .from('emergency_contacts')
      .update({ is_primary: true, priority: 1 })
      .eq('id', id);

    if (error) {
      console.error('Error setting primary:', error);
      return false;
    }

    setContacts(prev => prev.map(c => ({
      ...c,
      isPrimary: c.id === id,
      priority: c.id === id ? 1 : c.priority + 1,
    })));
    return true;
  }, []);

  useEffect(() => {
    loadContacts();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        loadContacts();
      } else {
        setContacts([]);
      }
    });

    return () => subscription.unsubscribe();
  }, [loadContacts]);

  return {
    contacts,
    loading,
    addContact,
    deleteContact,
    updateContact,
    setPrimaryContact,
    replaceAllContacts,
    loadContacts,
  };
};

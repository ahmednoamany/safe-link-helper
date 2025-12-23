import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Plus, Trash2, Phone, Star } from 'lucide-react';
import Layout from '@/components/Layout';
import UserAvatar from '@/components/UserAvatar';
import { useApp, EmergencyContact } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

const ContactsPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { contacts, setContacts } = useApp();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newContact, setNewContact] = useState({
    name: '',
    relationship: '',
    phone: '',
  });

  const handleAddContact = () => {
    if (!newContact.name || !newContact.phone) {
      toast({
        title: "Missing information",
        description: "Please fill in name and phone number.",
        variant: "destructive",
      });
      return;
    }

    const contact: EmergencyContact = {
      id: Date.now().toString(),
      name: newContact.name,
      relationship: newContact.relationship,
      phone: newContact.phone,
      avatar: '',
      isPrimary: contacts.length === 0,
      priority: contacts.length + 1,
    };

    setContacts([...contacts, contact]);
    setNewContact({ name: '', relationship: '', phone: '' });
    setIsDialogOpen(false);
    toast({
      title: "Contact added",
      description: `${newContact.name} has been added to your emergency contacts.`,
    });
  };

  const handleDeleteContact = (id: string) => {
    setContacts(contacts.filter((c) => c.id !== id));
    toast({
      title: "Contact removed",
      description: "The contact has been removed from your emergency list.",
    });
  };

  const handleSetPrimary = (id: string) => {
    setContacts(
      contacts.map((c) => ({
        ...c,
        isPrimary: c.id === id,
        priority: c.id === id ? 1 : c.priority + 1,
      }))
    );
    toast({
      title: "Primary contact updated",
      description: "This contact is now your primary emergency contact.",
    });
  };

  return (
    <Layout>
      <div className="page-container">
        {/* Header */}
        <div className="page-header justify-between">
          <button
            onClick={() => navigate(-1)}
            className="icon-button text-foreground hover:bg-secondary"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-semibold text-foreground">Emergency Contacts</h1>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <button className="icon-button text-primary hover:bg-primary/10">
                <Plus className="w-6 h-6" />
              </button>
            </DialogTrigger>
            <DialogContent className="max-w-sm mx-4">
              <DialogHeader>
                <DialogTitle>Add Contact</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Name</label>
                  <input
                    type="text"
                    value={newContact.name}
                    onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                    className="input-field"
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Relationship</label>
                  <input
                    type="text"
                    value={newContact.relationship}
                    onChange={(e) => setNewContact({ ...newContact, relationship: e.target.value })}
                    className="input-field"
                    placeholder="e.g., Wife, Doctor, Friend"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Phone Number</label>
                  <input
                    type="tel"
                    value={newContact.phone}
                    onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                    className="input-field"
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
                <Button onClick={handleAddContact} className="w-full">
                  Add Contact
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="px-6 space-y-3">
          {contacts.length === 0 ? (
            <div className="text-center py-12 fade-in">
              <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                <Phone className="w-10 h-10 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">No contacts yet</h3>
              <p className="text-muted-foreground mb-4">Add emergency contacts to get started</p>
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Add Contact
              </Button>
            </div>
          ) : (
            contacts.map((contact, index) => (
              <div
                key={contact.id}
                className="bg-card rounded-2xl p-4 shadow-sm flex items-center gap-4 fade-in"
                style={{ animationDelay: `${0.1 * index}s` }}
              >
                <UserAvatar
                  src={contact.avatar}
                  name={contact.name}
                  size="md"
                  showOnlineStatus={contact.isPrimary}
                  isOnline
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-foreground truncate">{contact.name}</h3>
                    {contact.isPrimary && (
                      <Star className="w-4 h-4 text-warning fill-warning" />
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{contact.relationship}</p>
                  <p className="text-xs text-muted-foreground">{contact.phone}</p>
                </div>
                <div className="flex items-center gap-2">
                  {!contact.isPrimary && (
                    <button
                      onClick={() => handleSetPrimary(contact.id)}
                      className="icon-button text-muted-foreground hover:text-warning hover:bg-warning/10"
                      title="Set as primary"
                    >
                      <Star className="w-5 h-5" />
                    </button>
                  )}
                  <button
                    onClick={() => window.location.href = `tel:${contact.phone}`}
                    className="call-button"
                  >
                    <Phone className="w-5 h-5" />
                  </button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <button className="icon-button text-muted-foreground hover:text-sos hover:bg-sos/10">
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="max-w-sm mx-4">
                      <AlertDialogHeader>
                        <AlertDialogTitle>Remove Contact?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will remove {contact.name} from your emergency contacts.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDeleteContact(contact.id)}
                          className="bg-sos hover:bg-sos/90"
                        >
                          Remove
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </Layout>
  );
};

export default ContactsPage;

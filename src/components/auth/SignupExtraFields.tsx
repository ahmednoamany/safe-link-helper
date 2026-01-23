import { Input } from "@/components/ui/input";

type Props = {
  phone: string;
  setPhone: (v: string) => void;
  age: string;
  setAge: (v: string) => void;
  bloodType: string;
  setBloodType: (v: string) => void;
  chronicConditions: string;
  setChronicConditions: (v: string) => void;
  allergies: string;
  setAllergies: (v: string) => void;
  medications: string;
  setMedications: (v: string) => void;
  emergencyNotes: string;
  setEmergencyNotes: (v: string) => void;
};

const bloodTypes = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function SignupExtraFields(props: Props) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">رقم الهاتف</label>
        <Input
          inputMode="tel"
          placeholder="مثال: +20 10 0000 0000"
          value={props.phone}
          onChange={(e) => props.setPhone(e.target.value)}
          className="bg-secondary/50 border-border rounded-xl h-12"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">العمر</label>
        <Input
          inputMode="numeric"
          placeholder="مثال: 25"
          value={props.age}
          onChange={(e) => props.setAge(e.target.value)}
          className="bg-secondary/50 border-border rounded-xl h-12"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">فصيلة الدم</label>
        <select
          value={props.bloodType}
          onChange={(e) => props.setBloodType(e.target.value)}
          className="w-full bg-secondary/50 border border-border rounded-xl h-12 px-3 text-foreground"
          required
        >
          <option value="" disabled>
            اختر فصيلة الدم
          </option>
          {bloodTypes.map((bt) => (
            <option key={bt} value={bt}>
              {bt}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">الأمراض (افصل بفواصل ,)</label>
        <Input
          placeholder="مثال: ضغط, سكر"
          value={props.chronicConditions}
          onChange={(e) => props.setChronicConditions(e.target.value)}
          className="bg-secondary/50 border-border rounded-xl h-12"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">الحساسية (اختياري)</label>
        <Input
          placeholder="مثال: بنسلين, فول سوداني"
          value={props.allergies}
          onChange={(e) => props.setAllergies(e.target.value)}
          className="bg-secondary/50 border-border rounded-xl h-12"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">الأدوية (اختياري)</label>
        <Input
          placeholder="مثال: Metformin, Aspirin"
          value={props.medications}
          onChange={(e) => props.setMedications(e.target.value)}
          className="bg-secondary/50 border-border rounded-xl h-12"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">ملاحظات طوارئ (اختياري)</label>
        <Input
          placeholder="أي معلومات مهمة للمسعفين"
          value={props.emergencyNotes}
          onChange={(e) => props.setEmergencyNotes(e.target.value)}
          className="bg-secondary/50 border-border rounded-xl h-12"
        />
      </div>
    </div>
  );
}

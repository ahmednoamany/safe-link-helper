import { Input } from "@/components/ui/input";

type Props = {
  phone: string;
  setPhone: (v: string) => void;
  age: string;
  setAge: (v: string) => void;
  bloodType: string;
  setBloodType: (v: string) => void;
};

const bloodTypes = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function StepPersonal(props: Props) {
  return (
    <div className="space-y-4" dir="rtl">
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">رقم الهاتف</label>
        <Input
          inputMode="tel"
          placeholder="مثال: +20 10 0000 0000"
          value={props.phone}
          onChange={(e) => props.setPhone(e.target.value)}
          className="bg-secondary/50 border-border rounded-xl h-12"
          required
          dir="ltr"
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
    </div>
  );
}

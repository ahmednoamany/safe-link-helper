import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Link } from "react-router-dom";

type Props = {
  chronicConditions: string;
  setChronicConditions: (v: string) => void;
  allergies: string;
  setAllergies: (v: string) => void;
  medications: string;
  setMedications: (v: string) => void;
  emergencyNotes: string;
  setEmergencyNotes: (v: string) => void;
  agreeToPolicy: boolean;
  setAgreeToPolicy: (v: boolean) => void;
};

export default function StepMedical(props: Props) {
  return (
    <div className="space-y-4" dir="rtl">
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          الأمراض المزمنة (افصل بفواصل ,)
        </label>
        <Input
          placeholder="مثال: ضغط, سكر"
          value={props.chronicConditions}
          onChange={(e) => props.setChronicConditions(e.target.value)}
          className="bg-secondary/50 border-border rounded-xl h-12"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          الحساسية (اختياري)
        </label>
        <Input
          placeholder="مثال: بنسلين, فول سوداني"
          value={props.allergies}
          onChange={(e) => props.setAllergies(e.target.value)}
          className="bg-secondary/50 border-border rounded-xl h-12"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          الأدوية (اختياري)
        </label>
        <Input
          placeholder="مثال: Metformin, Aspirin"
          value={props.medications}
          onChange={(e) => props.setMedications(e.target.value)}
          className="bg-secondary/50 border-border rounded-xl h-12"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          ملاحظات طوارئ (اختياري)
        </label>
        <Input
          placeholder="أي معلومات مهمة للمسعفين"
          value={props.emergencyNotes}
          onChange={(e) => props.setEmergencyNotes(e.target.value)}
          className="bg-secondary/50 border-border rounded-xl h-12"
        />
      </div>

      <div className="flex items-center gap-2 pt-2">
        <Checkbox
          id="privacy"
          checked={props.agreeToPolicy}
          onCheckedChange={(checked) => props.setAgreeToPolicy(checked as boolean)}
          className="border-border"
        />
        <label htmlFor="privacy" className="text-sm text-muted-foreground">
          أوافق على{" "}
          <Link to="/privacy" className="text-primary hover:underline">
            سياسة الخصوصية
          </Link>
        </label>
      </div>
    </div>
  );
}

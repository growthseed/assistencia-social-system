import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { states, getChurchesByState } from "@/data/churches";

interface ChurchSelectorProps {
  selectedState: string;
  selectedChurch: string;
  onStateChange: (state: string) => void;
  onChurchChange: (church: string) => void;
}

export const ChurchSelector = ({
  selectedState,
  selectedChurch,
  onStateChange,
  onChurchChange,
}: ChurchSelectorProps) => {
  const churches = selectedState ? getChurchesByState(selectedState) : [];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="space-y-2">
        <Label htmlFor="state">Estado</Label>
        <Select value={selectedState} onValueChange={onStateChange}>
          <SelectTrigger id="state">
            <SelectValue placeholder="Selecione o estado" />
          </SelectTrigger>
          <SelectContent>
            {states.map((state) => (
              <SelectItem key={state} value={state}>
                {state}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="church">Igreja</Label>
        <Select
          value={selectedChurch}
          onValueChange={onChurchChange}
          disabled={!selectedState}
        >
          <SelectTrigger id="church">
            <SelectValue placeholder="Selecione a igreja" />
          </SelectTrigger>
          <SelectContent>
            {churches.map((church, index) => (
              <SelectItem key={index} value={church.city}>
                {church.city}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};

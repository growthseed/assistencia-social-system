import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Heart, User, MapPin, Briefcase, GraduationCap, Car, Church, Stethoscope, Calendar, Phone, CheckCircle2 } from "lucide-react";

// Constantes para estados brasileiros
const ESTADOS_BRASIL = [
  { sigla: "AC", nome: "Acre" }, { sigla: "AL", nome: "Alagoas" }, { sigla: "AP", nome: "Amapá" },
  { sigla: "AM", nome: "Amazonas" }, { sigla: "BA", nome: "Bahia" }, { sigla: "CE", nome: "Ceará" },
  { sigla: "DF", nome: "Distrito Federal" }, { sigla: "ES", nome: "Espírito Santo" },
  { sigla: "GO", nome: "Goiás" }, { sigla: "MA", nome: "Maranhão" }, { sigla: "MT", nome: "Mato Grosso" },
  { sigla: "MS", nome: "Mato Grosso do Sul" }, { sigla: "MG", nome: "Minas Gerais" },
  { sigla: "PA", nome: "Pará" }, { sigla: "PB", nome: "Paraíba" }, { sigla: "PR", nome: "Paraná" },
  { sigla: "PE", nome: "Pernambuco" }, { sigla: "PI", nome: "Piauí" }, { sigla: "RJ", nome: "Rio de Janeiro" },
  { sigla: "RN", nome: "Rio Grande do Norte" }, { sigla: "RS", nome: "Rio Grande do Sul" },
  { sigla: "RO", nome: "Rondônia" }, { sigla: "RR", nome: "Roraima" }, { sigla: "SC", nome: "Santa Catarina" },
  { sigla: "SP", nome: "São Paulo" }, { sigla: "SE", nome: "Sergipe" }, { sigla: "TO", nome: "Tocantins" }
];

const REGIOES_BRASIL = [
  { id: "norte", nome: "Região Norte" },
  { id: "nordeste", nome: "Região Nordeste" },
  { id: "centro_oeste", nome: "Região Centro-Oeste" },
  { id: "sudeste", nome: "Região Sudeste" },
  { id: "sul", nome: "Região Sul" }
];

interface Profession {
  id: string;
  name: string;
  category: string;
}

interface EducationLevel {
  id: string;
  name: string;
  order_num: number;
}

interface Religion {
  id: string;
  name: string;
}

export default function VolunteerRegistration() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [professions, setProfessions] = useState<Profession[]>([]);
  const [educationLevels, setEducationLevels] = useState<EducationLevel[]>([]);
  const [religions, setReligions] = useState<Religion[]>([]);

  // Form state
  const [formData, setFormData] = useState({
    // Dados básicos
    name: "",
    cpf: "",
    email: "",
    
    // Endereço residencial
    cep: "",
    address: "",
    neighborhood: "",
    city: "",
    state: "",
    
    // Endereço profissional
    professional_cep: "",
    professional_address: "",
    professional_neighborhood: "",
    professional_city: "",
    professional_state: "",
    
    // Motivação
    motivation: "",
    
    // Termos
    accepted_terms: false,
    signed_responsibility_term: false,
    
    // Dados pessoais
    gender: "",
    marital_status: "",
    spouse_name: "",
    birth_date: "",
    has_children: false,
    children_info: "",
    children_special_needs: "",
    
    // Contato
    phone: "",
    cellphone: "",
    best_call_time: "",
    
    // Formação e profissão
    education_level_id: "",
    profession_id: "",
    professional_registration: "",
    has_multiple_professions: false,
    other_professions: "",
    professional_experience: "",
    
    // Habilitação
    has_drivers_license: false,
    drivers_license_category: "",
    
    // Religião
    previous_religion_id: "",
    current_religion_id: "",
    religious_activity: "",
    
    // Habilidades
    artistic_skills: "",
    likes_public_speaking: false,
    
    // Experiência em missões
    previous_mission_experience: false,
    previous_mission_details: "",
    previous_mission_institution: "",
    previous_mission_activities: "",
    
    // Disponibilidade
    availability: "",
    available_dates: "",
    preferred_regions: [] as string[],
    work_in_residence_city: "",
    
    // Custos
    can_pay_own_travel: false,
    can_advance_costs: false,
    needs_equipment: false,
    equipment_needed: "",
    
    // Saúde
    blood_type: "",
    has_allergies: false,
    allergies_details: "",
    has_heart_problems: false,
    practices_physical_activity: false,
    physical_activity_details: "",
    has_pacemaker_or_implant: false,
    has_chronic_disease: false,
    chronic_disease_details: "",
    had_dengue_malaria_etc: false,
    dengue_malaria_details: "",
    has_special_needs: false,
    special_needs_details: "",
    uses_special_medication: false,
    medication_details: "",
    usual_sleep_time: "",
    has_insomnia: false,
    insomnia_details: "",
    needs_special_diet: false,
    special_diet_details: "",
    needs_special_accommodation: false,
    has_life_insurance: false,
    emergency_contact_name: "",
    emergency_contact_phone: "",
    
    // Outros
    is_smoker: false,
    drinks_alcohol: false,
    has_health_plan: false,
    health_plan_company: "",
    has_criminal_record: false,
    used_illegal_drugs: false
  });

  // Carregar dados de lookup
  useEffect(() => {
    loadLookupData();
  }, []);

  const loadLookupData = async () => {
    try {
      // Profissões
      const { data: profs } = await supabase
        .from("professions")
        .select("*")
        .order("name");
      if (profs) setProfessions(profs);

      // Níveis de educação
      const { data: eduLevels } = await supabase
        .from("education_levels")
        .select("*")
        .order("order_num");
      if (eduLevels) setEducationLevels(eduLevels);

      // Religiões
      const { data: rels } = await supabase
        .from("religions")
        .select("*")
        .order("name");
      if (rels) setReligions(rels);
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
    }
  };

  // Formatar CPF
  const formatCPF = (value: string) => {
    return value
      .replace(/\D/g, "")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})/, "$1-$2")
      .replace(/(-\d{2})\d+?$/, "$1");
  };

  // Formatar telefone
  const formatPhone = (value: string) => {
    return value
      .replace(/\D/g, "")
      .replace(/(\d{2})(\d)/, "($1) $2")
      .replace(/(\d{5})(\d)/, "$1-$2")
      .replace(/(-\d{4})\d+?$/, "$1");
  };

  // Formatar CEP
  const formatCEP = (value: string) => {
    return value
      .replace(/\D/g, "")
      .replace(/(\d{5})(\d)/, "$1-$2")
      .replace(/(-\d{3})\d+?$/, "$1");
  };

  // Handler de mudança
  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Handler para regiões
  const handleRegionChange = (regionId: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      preferred_regions: checked
        ? [...prev.preferred_regions, regionId]
        : prev.preferred_regions.filter(r => r !== regionId)
    }));
  };

  // Submeter formulário
  const handleSubmit = async () => {
    if (!formData.name || !formData.cpf || !formData.email) {
      toast.error("Preencha os campos obrigatórios: Nome, CPF e E-mail");
      return;
    }

    if (!formData.accepted_terms) {
      toast.error("Você precisa aceitar os termos do voluntariado");
      return;
    }

    setLoading(true);
    try {
      const dataToInsert = {
        ...formData,
        cpf: formData.cpf.replace(/\D/g, ""),
        accepted_terms_at: formData.accepted_terms ? new Date().toISOString() : null,
        education_level_id: formData.education_level_id || null,
        profession_id: formData.profession_id || null,
        previous_religion_id: formData.previous_religion_id || null,
        current_religion_id: formData.current_religion_id || null
      };

      const { error } = await supabase
        .from("volunteers")
        .insert(dataToInsert);

      if (error) throw error;

      toast.success("Cadastro realizado com sucesso! Em breve entraremos em contato.");
      navigate("/");
    } catch (error: any) {
      console.error("Erro ao cadastrar:", error);
      if (error.message?.includes("duplicate")) {
        toast.error("CPF já cadastrado no sistema");
      } else {
        toast.error("Erro ao realizar cadastro. Tente novamente.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Termos do voluntariado
  const termsText = `CONDIÇÕES GERAIS:

1. O trabalho voluntário a ser desempenhado junto ao PROJETO VOLUNTÁRIOS DO BEM em ligação à ORGANIZAÇÃO DE ASSISTÊNCIA SOCIAL BOM SAMARITANO, de acordo com a Lei nº 9.608/98 de 18/02/1998, é atividade não remunerada, e não gera vínculo empregatício nem funcional, ou quaisquer obrigações trabalhistas, previdenciárias ou afins.

2. Compete ao voluntário participar das atividades acordadas e cumprir com desempenho e interesse a atividade estabelecida.

3. Será de inteira responsabilidade do Voluntário, qualquer dano ou prejuízo que causar, se comprometendo inclusive neste ato.

4. O Voluntário isenta plenamente a Instituição de qualquer responsabilidade referente a acidentes pessoais ou materiais, que por ventura, venha a ocorrer no desempenho de suas atividades.

5. O desligamento do voluntário nas atividades da Instituição poderá ocorrer a qualquer momento, independente de aviso prévio ou qualquer outro meio, bastando apenas o desejo expresso de ambas as partes.

O presente Termo de Adesão estará em vigor até o final de um ano, quando deverá ser renovado, caso seja de interesse de ambas as partes.

Declaro estar ciente da legislação específica, regimento interno e código de ética e que aceito atuar como voluntário conforme este Termo de Adesão.`;

  const steps = [
    { number: 1, title: "Dados Pessoais", icon: User },
    { number: 2, title: "Endereço", icon: MapPin },
    { number: 3, title: "Profissão", icon: Briefcase },
    { number: 4, title: "Religião", icon: Church },
    { number: 5, title: "Missões", icon: Heart },
    { number: 6, title: "Saúde", icon: Stethoscope },
    { number: 7, title: "Finalizar", icon: CheckCircle2 }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="bg-orange-100 p-4 rounded-full">
              <Heart className="h-12 w-12 text-orange-600" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Cadastro de Voluntário</h1>
          <p className="text-gray-600">
            Preencha o formulário para se cadastrar como voluntário nas missões humanitárias
          </p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            {steps.map((step, idx) => (
              <div key={step.number} className="flex items-center">
                <button
                  onClick={() => setCurrentStep(step.number)}
                  className={`flex flex-col items-center ${currentStep >= step.number ? "text-orange-600" : "text-gray-400"}`}
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-1 ${
                    currentStep === step.number 
                      ? "bg-orange-600 text-white" 
                      : currentStep > step.number 
                        ? "bg-orange-200 text-orange-700"
                        : "bg-gray-200"
                  }`}>
                    <step.icon className="h-5 w-5" />
                  </div>
                  <span className="text-xs hidden sm:block">{step.title}</span>
                </button>
                {idx < steps.length - 1 && (
                  <div className={`w-8 sm:w-16 h-1 mx-1 ${currentStep > step.number ? "bg-orange-300" : "bg-gray-200"}`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step 1: Dados Pessoais */}
        {currentStep === 1 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Dados Pessoais
              </CardTitle>
              <CardDescription>Informações básicas de identificação</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <Label htmlFor="name">Nome Completo *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    placeholder="Seu nome completo"
                  />
                </div>
                
                <div>
                  <Label htmlFor="cpf">CPF *</Label>
                  <Input
                    id="cpf"
                    value={formData.cpf}
                    onChange={(e) => handleChange("cpf", formatCPF(e.target.value))}
                    placeholder="000.000.000-00"
                    maxLength={14}
                  />
                </div>
                
                <div>
                  <Label htmlFor="email">E-mail *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    placeholder="seu@email.com"
                  />
                </div>

                <div>
                  <Label htmlFor="birth_date">Data de Nascimento</Label>
                  <Input
                    id="birth_date"
                    type="date"
                    value={formData.birth_date}
                    onChange={(e) => handleChange("birth_date", e.target.value)}
                  />
                </div>

                <div>
                  <Label>Sexo</Label>
                  <Select value={formData.gender} onValueChange={(v) => handleChange("gender", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="masculino">Masculino</SelectItem>
                      <SelectItem value="feminino">Feminino</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Estado Civil</Label>
                  <Select value={formData.marital_status} onValueChange={(v) => handleChange("marital_status", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="solteiro">Solteiro(a)</SelectItem>
                      <SelectItem value="casado">Casado(a)</SelectItem>
                      <SelectItem value="divorciado">Divorciado(a)</SelectItem>
                      <SelectItem value="viuvo">Viúvo(a)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {formData.marital_status === "casado" && (
                  <div>
                    <Label htmlFor="spouse_name">Nome do Cônjuge</Label>
                    <Input
                      id="spouse_name"
                      value={formData.spouse_name}
                      onChange={(e) => handleChange("spouse_name", e.target.value)}
                    />
                  </div>
                )}

                <div>
                  <Label htmlFor="phone">Telefone Residencial</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => handleChange("phone", formatPhone(e.target.value))}
                    placeholder="(00) 0000-0000"
                    maxLength={15}
                  />
                </div>

                <div>
                  <Label htmlFor="cellphone">Celular</Label>
                  <Input
                    id="cellphone"
                    value={formData.cellphone}
                    onChange={(e) => handleChange("cellphone", formatPhone(e.target.value))}
                    placeholder="(00) 00000-0000"
                    maxLength={15}
                  />
                </div>

                <div className="md:col-span-2">
                  <Label htmlFor="best_call_time">Melhor horário para contato</Label>
                  <Input
                    id="best_call_time"
                    value={formData.best_call_time}
                    onChange={(e) => handleChange("best_call_time", e.target.value)}
                    placeholder="Ex: Manhã, após 14h, etc."
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="has_children"
                    checked={formData.has_children}
                    onCheckedChange={(checked) => handleChange("has_children", checked)}
                  />
                  <Label htmlFor="has_children">Possui filhos?</Label>
                </div>

                {formData.has_children && (
                  <>
                    <div>
                      <Label htmlFor="children_info">Informações dos filhos (idades, se moram com você)</Label>
                      <Textarea
                        id="children_info"
                        value={formData.children_info}
                        onChange={(e) => handleChange("children_info", e.target.value)}
                        placeholder="Ex: 2 filhos, 8 e 12 anos, moram comigo"
                      />
                    </div>
                    <div>
                      <Label htmlFor="children_special_needs">Algum filho necessita de cuidados especiais?</Label>
                      <Textarea
                        id="children_special_needs"
                        value={formData.children_special_needs}
                        onChange={(e) => handleChange("children_special_needs", e.target.value)}
                      />
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Endereço */}
        {currentStep === 2 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Endereço
              </CardTitle>
              <CardDescription>Endereço residencial e profissional</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-medium mb-4">Endereço Residencial</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="cep">CEP *</Label>
                    <Input
                      id="cep"
                      value={formData.cep}
                      onChange={(e) => handleChange("cep", formatCEP(e.target.value))}
                      placeholder="00000-000"
                      maxLength={9}
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <Label htmlFor="address">Endereço *</Label>
                    <Input
                      id="address"
                      value={formData.address}
                      onChange={(e) => handleChange("address", e.target.value)}
                      placeholder="Rua, número, complemento"
                    />
                  </div>

                  <div>
                    <Label htmlFor="neighborhood">Bairro *</Label>
                    <Input
                      id="neighborhood"
                      value={formData.neighborhood}
                      onChange={(e) => handleChange("neighborhood", e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="city">Cidade *</Label>
                    <Input
                      id="city"
                      value={formData.city}
                      onChange={(e) => handleChange("city", e.target.value)}
                    />
                  </div>

                  <div>
                    <Label>Estado *</Label>
                    <Select value={formData.state} onValueChange={(v) => handleChange("state", v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        {ESTADOS_BRASIL.map((estado) => (
                          <SelectItem key={estado.sigla} value={estado.sigla}>
                            {estado.nome}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <h3 className="font-medium mb-4">Endereço Profissional (opcional)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="professional_cep">CEP</Label>
                    <Input
                      id="professional_cep"
                      value={formData.professional_cep}
                      onChange={(e) => handleChange("professional_cep", formatCEP(e.target.value))}
                      placeholder="00000-000"
                      maxLength={9}
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <Label htmlFor="professional_address">Endereço</Label>
                    <Input
                      id="professional_address"
                      value={formData.professional_address}
                      onChange={(e) => handleChange("professional_address", e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="professional_neighborhood">Bairro</Label>
                    <Input
                      id="professional_neighborhood"
                      value={formData.professional_neighborhood}
                      onChange={(e) => handleChange("professional_neighborhood", e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="professional_city">Cidade</Label>
                    <Input
                      id="professional_city"
                      value={formData.professional_city}
                      onChange={(e) => handleChange("professional_city", e.target.value)}
                    />
                  </div>

                  <div>
                    <Label>Estado</Label>
                    <Select value={formData.professional_state} onValueChange={(v) => handleChange("professional_state", v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        {ESTADOS_BRASIL.map((estado) => (
                          <SelectItem key={estado.sigla} value={estado.sigla}>
                            {estado.nome}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Profissão */}
        {currentStep === 3 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5" />
                Formação e Profissão
              </CardTitle>
              <CardDescription>Informações sobre sua formação acadêmica e profissão</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Formação Acadêmica</Label>
                  <Select value={formData.education_level_id} onValueChange={(v) => handleChange("education_level_id", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      {educationLevels.map((level) => (
                        <SelectItem key={level.id} value={level.id}>
                          {level.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Profissão Atual</Label>
                  <Select value={formData.profession_id} onValueChange={(v) => handleChange("profession_id", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      {professions.map((prof) => (
                        <SelectItem key={prof.id} value={prof.id}>
                          {prof.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="professional_registration">Registro Profissional (CRM, CRO, OAB, etc.)</Label>
                  <Input
                    id="professional_registration"
                    value={formData.professional_registration}
                    onChange={(e) => handleChange("professional_registration", e.target.value)}
                    placeholder="Número do registro"
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="has_multiple_professions"
                    checked={formData.has_multiple_professions}
                    onCheckedChange={(checked) => handleChange("has_multiple_professions", checked)}
                  />
                  <Label htmlFor="has_multiple_professions">Possui mais de uma profissão?</Label>
                </div>

                {formData.has_multiple_professions && (
                  <div className="md:col-span-2">
                    <Label htmlFor="other_professions">Outras profissões</Label>
                    <Input
                      id="other_professions"
                      value={formData.other_professions}
                      onChange={(e) => handleChange("other_professions", e.target.value)}
                    />
                  </div>
                )}

                <div className="md:col-span-2">
                  <Label htmlFor="professional_experience">Experiência Profissional</Label>
                  <Textarea
                    id="professional_experience"
                    value={formData.professional_experience}
                    onChange={(e) => handleChange("professional_experience", e.target.value)}
                    placeholder="Descreva brevemente sua experiência profissional"
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="font-medium flex items-center gap-2">
                  <Car className="h-5 w-5" />
                  Habilitação
                </h3>
                
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="has_drivers_license"
                    checked={formData.has_drivers_license}
                    onCheckedChange={(checked) => handleChange("has_drivers_license", checked)}
                  />
                  <Label htmlFor="has_drivers_license">Possui CNH?</Label>
                </div>

                {formData.has_drivers_license && (
                  <div>
                    <Label>Categoria da CNH</Label>
                    <Select value={formData.drivers_license_category} onValueChange={(v) => handleChange("drivers_license_category", v)}>
                      <SelectTrigger className="w-48">
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="A">A</SelectItem>
                        <SelectItem value="B">B</SelectItem>
                        <SelectItem value="AB">AB</SelectItem>
                        <SelectItem value="C">C</SelectItem>
                        <SelectItem value="D">D</SelectItem>
                        <SelectItem value="E">E</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="font-medium">Habilidades</h3>
                
                <div>
                  <Label htmlFor="artistic_skills">Habilidades artísticas, instrumentos musicais, canto</Label>
                  <Textarea
                    id="artistic_skills"
                    value={formData.artistic_skills}
                    onChange={(e) => handleChange("artistic_skills", e.target.value)}
                    placeholder="Ex: Toco violão, canto no coral, etc."
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="likes_public_speaking"
                    checked={formData.likes_public_speaking}
                    onCheckedChange={(checked) => handleChange("likes_public_speaking", checked)}
                  />
                  <Label htmlFor="likes_public_speaking">Gosta de falar em público?</Label>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 4: Religião */}
        {currentStep === 4 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Church className="h-5 w-5" />
                Religião
              </CardTitle>
              <CardDescription>Informações sobre sua vida religiosa</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Religião Anterior</Label>
                  <Select value={formData.previous_religion_id} onValueChange={(v) => handleChange("previous_religion_id", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      {religions.map((rel) => (
                        <SelectItem key={rel.id} value={rel.id}>
                          {rel.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Religião Atual</Label>
                  <Select value={formData.current_religion_id} onValueChange={(v) => handleChange("current_religion_id", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      {religions.map((rel) => (
                        <SelectItem key={rel.id} value={rel.id}>
                          {rel.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="md:col-span-2">
                  <Label htmlFor="religious_activity">Exerce alguma atividade em sua religião?</Label>
                  <Textarea
                    id="religious_activity"
                    value={formData.religious_activity}
                    onChange={(e) => handleChange("religious_activity", e.target.value)}
                    placeholder="Ex: Professor de Escola Sabatina, Diácono, etc."
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 5: Experiência em Missões */}
        {currentStep === 5 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5" />
                Experiência em Missões e Disponibilidade
              </CardTitle>
              <CardDescription>Sua experiência prévia e disponibilidade para missões</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="previous_mission_experience"
                    checked={formData.previous_mission_experience}
                    onCheckedChange={(checked) => handleChange("previous_mission_experience", checked)}
                  />
                  <Label htmlFor="previous_mission_experience">Já participou de alguma missão humanitária?</Label>
                </div>

                {formData.previous_mission_experience && (
                  <div className="grid grid-cols-1 gap-4 pl-6">
                    <div>
                      <Label htmlFor="previous_mission_details">Quando e onde?</Label>
                      <Input
                        id="previous_mission_details"
                        value={formData.previous_mission_details}
                        onChange={(e) => handleChange("previous_mission_details", e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="previous_mission_institution">Por qual instituição?</Label>
                      <Input
                        id="previous_mission_institution"
                        value={formData.previous_mission_institution}
                        onChange={(e) => handleChange("previous_mission_institution", e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="previous_mission_activities">Atividades desempenhadas</Label>
                      <Textarea
                        id="previous_mission_activities"
                        value={formData.previous_mission_activities}
                        onChange={(e) => handleChange("previous_mission_activities", e.target.value)}
                      />
                    </div>
                  </div>
                )}
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="font-medium">Disponibilidade</h3>
                
                <div>
                  <Label>Com que frequência pode participar?</Label>
                  <Select value={formData.availability} onValueChange={(v) => handleChange("availability", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="semanalmente">Semanalmente</SelectItem>
                      <SelectItem value="mensal">1 vez por mês</SelectItem>
                      <SelectItem value="trimestral">1 vez por trimestre</SelectItem>
                      <SelectItem value="semestral">1 vez por semestre</SelectItem>
                      <SelectItem value="anual">1 vez por ano</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="available_dates">Datas disponíveis para 2025</Label>
                  <Textarea
                    id="available_dates"
                    value={formData.available_dates}
                    onChange={(e) => handleChange("available_dates", e.target.value)}
                    placeholder="Ex: Fevereiro, Julho, feriados prolongados..."
                  />
                </div>

                <div>
                  <Label className="mb-2 block">Em quais regiões gostaria de atuar?</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {REGIOES_BRASIL.map((regiao) => (
                      <div key={regiao.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={`regiao-${regiao.id}`}
                          checked={formData.preferred_regions.includes(regiao.id)}
                          onCheckedChange={(checked) => handleRegionChange(regiao.id, !!checked)}
                        />
                        <Label htmlFor={`regiao-${regiao.id}`}>{regiao.nome}</Label>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <Label>Gostaria de atuar na sua cidade de residência?</Label>
                  <Select value={formData.work_in_residence_city} onValueChange={(v) => handleChange("work_in_residence_city", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sim">Sim</SelectItem>
                      <SelectItem value="nao">Não</SelectItem>
                      <SelectItem value="nao_necessariamente">Não necessariamente</SelectItem>
                      <SelectItem value="sempre_que_possivel">Sempre que possível</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="font-medium">Custos e Equipamentos</h3>

                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="can_pay_own_travel"
                      checked={formData.can_pay_own_travel}
                      onCheckedChange={(checked) => handleChange("can_pay_own_travel", checked)}
                    />
                    <Label htmlFor="can_pay_own_travel">Pode custear própria passagem?</Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="can_advance_costs"
                      checked={formData.can_advance_costs}
                      onCheckedChange={(checked) => handleChange("can_advance_costs", checked)}
                    />
                    <Label htmlFor="can_advance_costs">Pode adiantar custos para reembolso posterior?</Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="needs_equipment"
                      checked={formData.needs_equipment}
                      onCheckedChange={(checked) => handleChange("needs_equipment", checked)}
                    />
                    <Label htmlFor="needs_equipment">Precisará de equipamentos para exercer seu trabalho?</Label>
                  </div>

                  {formData.needs_equipment && (
                    <div className="pl-6">
                      <Label htmlFor="equipment_needed">Quais equipamentos?</Label>
                      <Textarea
                        id="equipment_needed"
                        value={formData.equipment_needed}
                        onChange={(e) => handleChange("equipment_needed", e.target.value)}
                      />
                    </div>
                  )}
                </div>
              </div>

              <Separator />

              <div>
                <Label htmlFor="motivation">Motivação (opcional)</Label>
                <Textarea
                  id="motivation"
                  value={formData.motivation}
                  onChange={(e) => handleChange("motivation", e.target.value)}
                  placeholder="Resuma em poucas palavras qual o motivo de querer participar de uma missão humanitária"
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 6: Saúde */}
        {currentStep === 6 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Stethoscope className="h-5 w-5" />
                Informações de Saúde
              </CardTitle>
              <CardDescription>Informações importantes para sua segurança durante as missões</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Tipo Sanguíneo</Label>
                  <Select value={formData.blood_type} onValueChange={(v) => handleChange("blood_type", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A+">A+</SelectItem>
                      <SelectItem value="A-">A-</SelectItem>
                      <SelectItem value="B+">B+</SelectItem>
                      <SelectItem value="B-">B-</SelectItem>
                      <SelectItem value="AB+">AB+</SelectItem>
                      <SelectItem value="AB-">AB-</SelectItem>
                      <SelectItem value="O+">O+</SelectItem>
                      <SelectItem value="O-">O-</SelectItem>
                      <SelectItem value="nao_sei">Não sei</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-3">
                {[
                  { field: "has_allergies", label: "Possui alguma alergia?", detail: "allergies_details" },
                  { field: "has_heart_problems", label: "Possui algum problema cardíaco?", detail: null },
                  { field: "has_pacemaker_or_implant", label: "Usa marca-passo ou implante?", detail: null },
                  { field: "has_chronic_disease", label: "Possui alguma enfermidade crônica?", detail: "chronic_disease_details" },
                  { field: "had_dengue_malaria_etc", label: "Já teve dengue, malária ou similar?", detail: "dengue_malaria_details" },
                  { field: "has_special_needs", label: "Possui alguma necessidade especial?", detail: "special_needs_details" },
                  { field: "uses_special_medication", label: "Usa alguma medicação especial?", detail: "medication_details" },
                  { field: "has_insomnia", label: "Tem problemas com insônia?", detail: "insomnia_details" },
                  { field: "needs_special_diet", label: "Precisa de dieta especial?", detail: "special_diet_details" },
                  { field: "needs_special_accommodation", label: "Precisará de alojamento especial?", detail: null },
                  { field: "has_life_insurance", label: "Possui seguro de vida?", detail: null }
                ].map((item) => (
                  <div key={item.field} className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id={item.field}
                        checked={formData[item.field as keyof typeof formData] as boolean}
                        onCheckedChange={(checked) => handleChange(item.field, checked)}
                      />
                      <Label htmlFor={item.field}>{item.label}</Label>
                    </div>
                    {item.detail && formData[item.field as keyof typeof formData] && (
                      <div className="pl-6">
                        <Input
                          value={formData[item.detail as keyof typeof formData] as string}
                          onChange={(e) => handleChange(item.detail, e.target.value)}
                          placeholder="Especifique..."
                        />
                      </div>
                    )}
                  </div>
                ))}

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="practices_physical_activity"
                    checked={formData.practices_physical_activity}
                    onCheckedChange={(checked) => handleChange("practices_physical_activity", checked)}
                  />
                  <Label htmlFor="practices_physical_activity">Pratica atividade física?</Label>
                </div>
                {formData.practices_physical_activity && (
                  <div className="pl-6">
                    <Input
                      value={formData.physical_activity_details}
                      onChange={(e) => handleChange("physical_activity_details", e.target.value)}
                      placeholder="Qual atividade?"
                    />
                  </div>
                )}
              </div>

              <Separator />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="usual_sleep_time">Horário habitual de dormir</Label>
                  <Input
                    id="usual_sleep_time"
                    value={formData.usual_sleep_time}
                    onChange={(e) => handleChange("usual_sleep_time", e.target.value)}
                    placeholder="Ex: Por volta das 22h"
                  />
                </div>

                <div>
                  <Label htmlFor="emergency_contact_name">Contato de emergência</Label>
                  <Input
                    id="emergency_contact_name"
                    value={formData.emergency_contact_name}
                    onChange={(e) => handleChange("emergency_contact_name", e.target.value)}
                    placeholder="Nome do contato"
                  />
                </div>

                <div>
                  <Label htmlFor="emergency_contact_phone">Telefone de emergência</Label>
                  <Input
                    id="emergency_contact_phone"
                    value={formData.emergency_contact_phone}
                    onChange={(e) => handleChange("emergency_contact_phone", formatPhone(e.target.value))}
                    placeholder="(00) 00000-0000"
                    maxLength={15}
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-3">
                <h3 className="font-medium">Outras informações</h3>
                
                {[
                  { field: "is_smoker", label: "Fumante?" },
                  { field: "drinks_alcohol", label: "Consome bebida alcoólica?" },
                  { field: "has_criminal_record", label: "Possui antecedentes criminais?" },
                  { field: "used_illegal_drugs", label: "Já usou substâncias ilícitas?" }
                ].map((item) => (
                  <div key={item.field} className="flex items-center space-x-2">
                    <Checkbox
                      id={item.field}
                      checked={formData[item.field as keyof typeof formData] as boolean}
                      onCheckedChange={(checked) => handleChange(item.field, checked)}
                    />
                    <Label htmlFor={item.field}>{item.label}</Label>
                  </div>
                ))}

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="has_health_plan"
                    checked={formData.has_health_plan}
                    onCheckedChange={(checked) => handleChange("has_health_plan", checked)}
                  />
                  <Label htmlFor="has_health_plan">Possui plano de saúde?</Label>
                </div>
                {formData.has_health_plan && (
                  <div className="pl-6">
                    <Input
                      value={formData.health_plan_company}
                      onChange={(e) => handleChange("health_plan_company", e.target.value)}
                      placeholder="Qual empresa?"
                    />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 7: Finalizar */}
        {currentStep === 7 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5" />
                Termo de Voluntariado
              </CardTitle>
              <CardDescription>Leia e aceite os termos para finalizar seu cadastro</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-gray-50 p-4 rounded-lg max-h-64 overflow-y-auto">
                <pre className="whitespace-pre-wrap text-sm font-sans">{termsText}</pre>
              </div>

              <div className="space-y-4">
                <div className="flex items-start space-x-2">
                  <Checkbox
                    id="accepted_terms"
                    checked={formData.accepted_terms}
                    onCheckedChange={(checked) => handleChange("accepted_terms", checked)}
                  />
                  <Label htmlFor="accepted_terms" className="text-sm leading-relaxed">
                    Li e aceito os termos do voluntariado *
                  </Label>
                </div>

                <div className="flex items-start space-x-2">
                  <Checkbox
                    id="signed_responsibility_term"
                    checked={formData.signed_responsibility_term}
                    onCheckedChange={(checked) => handleChange("signed_responsibility_term", checked)}
                  />
                  <Label htmlFor="signed_responsibility_term" className="text-sm leading-relaxed">
                    Já assinei o termo de responsabilidade e voluntariado físico
                  </Label>
                </div>
              </div>

              <div className="bg-orange-50 p-4 rounded-lg">
                <h4 className="font-medium text-orange-800 mb-2">Resumo do cadastro</h4>
                <div className="text-sm text-orange-700 space-y-1">
                  <p><strong>Nome:</strong> {formData.name || "-"}</p>
                  <p><strong>E-mail:</strong> {formData.email || "-"}</p>
                  <p><strong>Cidade:</strong> {formData.city || "-"} / {formData.state || "-"}</p>
                  <p><strong>Celular:</strong> {formData.cellphone || "-"}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-6">
          <Button
            variant="outline"
            onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
            disabled={currentStep === 1}
          >
            Anterior
          </Button>

          {currentStep < 7 ? (
            <Button
              onClick={() => setCurrentStep(Math.min(7, currentStep + 1))}
              className="bg-orange-600 hover:bg-orange-700"
            >
              Próximo
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={loading || !formData.accepted_terms}
              className="bg-green-600 hover:bg-green-700"
            >
              {loading ? "Enviando..." : "Finalizar Cadastro"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { 
  Users, Search, Eye, CheckCircle, XCircle, Clock, 
  MapPin, Phone, Mail, Briefcase, UserCheck, UserX,
  Heart, FileText, Download
} from "lucide-react";

interface Volunteer {
  id: string;
  name: string;
  cpf: string;
  email: string;
  city: string;
  state: string;
  cellphone: string;
  profession_name: string | null;
  profession_category: string | null;
  education_level_name: string | null;
  current_religion_name: string | null;
  status: string;
  availability: string | null;
  created_at: string;
  birth_date: string | null;
  gender: string | null;
  has_drivers_license: boolean;
  previous_mission_experience: boolean;
  can_pay_own_travel: boolean;
  preferred_regions: string[] | null;
  motivation: string | null;
  professional_registration: string | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  blood_type: string | null;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: any }> = {
  pendente: { label: "Pendente", color: "bg-yellow-100 text-yellow-800", icon: Clock },
  aprovado: { label: "Aprovado", color: "bg-green-100 text-green-800", icon: CheckCircle },
  reprovado: { label: "Reprovado", color: "bg-red-100 text-red-800", icon: XCircle },
  inativo: { label: "Inativo", color: "bg-gray-100 text-gray-800", icon: UserX }
};

const AVAILABILITY_LABELS: Record<string, string> = {
  semanalmente: "Semanalmente",
  mensal: "1x por mês",
  trimestral: "1x por trimestre",
  semestral: "1x por semestre",
  anual: "1x por ano"
};

const REGIONS_LABELS: Record<string, string> = {
  norte: "Norte",
  nordeste: "Nordeste",
  centro_oeste: "Centro-Oeste",
  sudeste: "Sudeste",
  sul: "Sul"
};

export default function VolunteersList() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedVolunteer, setSelectedVolunteer] = useState<Volunteer | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  // Estatísticas
  const stats = {
    total: volunteers.length,
    pendentes: volunteers.filter(v => v.status === "pendente").length,
    aprovados: volunteers.filter(v => v.status === "aprovado").length,
    comExperiencia: volunteers.filter(v => v.previous_mission_experience).length
  };

  useEffect(() => {
    loadVolunteers();
  }, [statusFilter]);

  const loadVolunteers = async () => {
    try {
      setLoading(true);
      
      let query = supabase
        .from("v_volunteers_full")
        .select("*")
        .order("created_at", { ascending: false });

      if (statusFilter !== "all") {
        query = query.eq("status", statusFilter);
      }

      const { data, error } = await query;

      if (error) throw error;
      setVolunteers(data || []);
    } catch (error) {
      console.error("Erro ao carregar voluntários:", error);
      toast.error("Erro ao carregar lista de voluntários");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (volunteerId: string, newStatus: string) => {
    try {
      const updateData: any = { status: newStatus };
      
      if (newStatus === "aprovado") {
        updateData.approved_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from("volunteers")
        .update(updateData)
        .eq("id", volunteerId);

      if (error) throw error;

      toast.success(`Status atualizado para ${STATUS_CONFIG[newStatus].label}`);
      loadVolunteers();
      setShowDetails(false);
    } catch (error) {
      console.error("Erro ao atualizar status:", error);
      toast.error("Erro ao atualizar status");
    }
  };

  const filteredVolunteers = volunteers.filter(v =>
    v.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.profession_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("pt-BR");
  };

  const calculateAge = (birthDate: string) => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Users className="h-6 w-6" />
            Voluntários
          </h1>
          <p className="text-gray-500">Gerenciamento de voluntários cadastrados</p>
        </div>
        <Button onClick={() => window.open("/cadastro-voluntario", "_blank")}>
          <Heart className="h-4 w-4 mr-2" />
          Link de Cadastro
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              <Users className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Pendentes</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pendentes}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Aprovados</p>
                <p className="text-2xl font-bold text-green-600">{stats.aprovados}</p>
              </div>
              <UserCheck className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Com Experiência</p>
                <p className="text-2xl font-bold text-purple-600">{stats.comExperiencia}</p>
              </div>
              <Heart className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Buscar por nome, email, cidade ou profissão..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os status</SelectItem>
                <SelectItem value="pendente">Pendentes</SelectItem>
                <SelectItem value="aprovado">Aprovados</SelectItem>
                <SelectItem value="reprovado">Reprovados</SelectItem>
                <SelectItem value="inativo">Inativos</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="pt-6">
          {loading ? (
            <div className="text-center py-8 text-gray-500">Carregando...</div>
          ) : filteredVolunteers.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              Nenhum voluntário encontrado
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Contato</TableHead>
                  <TableHead>Cidade/UF</TableHead>
                  <TableHead>Profissão</TableHead>
                  <TableHead>Disponibilidade</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Cadastro</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredVolunteers.map((volunteer) => {
                  const StatusIcon = STATUS_CONFIG[volunteer.status]?.icon || Clock;
                  return (
                    <TableRow key={volunteer.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{volunteer.name}</p>
                          {volunteer.previous_mission_experience && (
                            <Badge variant="outline" className="text-xs mt-1">
                              <Heart className="h-3 w-3 mr-1" />
                              Experiente
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm space-y-1">
                          <p className="flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {volunteer.email}
                          </p>
                          {volunteer.cellphone && (
                            <p className="flex items-center gap-1">
                              <Phone className="h-3 w-3" />
                              {volunteer.cellphone}
                            </p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {volunteer.city && volunteer.state ? (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {volunteer.city}/{volunteer.state}
                          </span>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell>
                        {volunteer.profession_name ? (
                          <Badge variant="secondary">
                            {volunteer.profession_name}
                          </Badge>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell>
                        {volunteer.availability ? (
                          <span className="text-sm">
                            {AVAILABILITY_LABELS[volunteer.availability] || volunteer.availability}
                          </span>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge className={STATUS_CONFIG[volunteer.status]?.color}>
                          <StatusIcon className="h-3 w-3 mr-1" />
                          {STATUS_CONFIG[volunteer.status]?.label || volunteer.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-gray-500">
                        {formatDate(volunteer.created_at)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedVolunteer(volunteer);
                            setShowDetails(true);
                          }}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Details Modal */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {selectedVolunteer && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center justify-between">
                  <span>{selectedVolunteer.name}</span>
                  <Badge className={STATUS_CONFIG[selectedVolunteer.status]?.color}>
                    {STATUS_CONFIG[selectedVolunteer.status]?.label}
                  </Badge>
                </DialogTitle>
                <DialogDescription>
                  Cadastrado em {formatDate(selectedVolunteer.created_at)}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6">
                {/* Dados Pessoais */}
                <div>
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Dados Pessoais
                  </h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">CPF:</span>
                      <span className="ml-2">{selectedVolunteer.cpf}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">E-mail:</span>
                      <span className="ml-2">{selectedVolunteer.email}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Celular:</span>
                      <span className="ml-2">{selectedVolunteer.cellphone || "-"}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Idade:</span>
                      <span className="ml-2">
                        {selectedVolunteer.birth_date 
                          ? `${calculateAge(selectedVolunteer.birth_date)} anos`
                          : "-"
                        }
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">Gênero:</span>
                      <span className="ml-2 capitalize">{selectedVolunteer.gender || "-"}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Tipo Sanguíneo:</span>
                      <span className="ml-2">{selectedVolunteer.blood_type || "-"}</span>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Localização */}
                <div>
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    Localização
                  </h3>
                  <div className="text-sm">
                    <p>{selectedVolunteer.city}/{selectedVolunteer.state}</p>
                  </div>
                </div>

                <Separator />

                {/* Profissão */}
                <div>
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Briefcase className="h-4 w-4" />
                    Profissão e Formação
                  </h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Profissão:</span>
                      <span className="ml-2">{selectedVolunteer.profession_name || "-"}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Registro:</span>
                      <span className="ml-2">{selectedVolunteer.professional_registration || "-"}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Formação:</span>
                      <span className="ml-2">{selectedVolunteer.education_level_name || "-"}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">CNH:</span>
                      <span className="ml-2">{selectedVolunteer.has_drivers_license ? "Sim" : "Não"}</span>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Disponibilidade */}
                <div>
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Heart className="h-4 w-4" />
                    Disponibilidade para Missões
                  </h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Frequência:</span>
                      <span className="ml-2">
                        {selectedVolunteer.availability 
                          ? AVAILABILITY_LABELS[selectedVolunteer.availability]
                          : "-"
                        }
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">Experiência prévia:</span>
                      <span className="ml-2">
                        {selectedVolunteer.previous_mission_experience ? "Sim" : "Não"}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">Custeia viagem:</span>
                      <span className="ml-2">
                        {selectedVolunteer.can_pay_own_travel ? "Sim" : "Não"}
                      </span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-gray-500">Regiões preferidas:</span>
                      <div className="flex gap-1 mt-1">
                        {selectedVolunteer.preferred_regions?.map(region => (
                          <Badge key={region} variant="outline" className="text-xs">
                            {REGIONS_LABELS[region] || region}
                          </Badge>
                        )) || <span className="text-gray-400">Não informado</span>}
                      </div>
                    </div>
                  </div>
                </div>

                {selectedVolunteer.motivation && (
                  <>
                    <Separator />
                    <div>
                      <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <FileText className="h-4 w-4" />
                        Motivação
                      </h3>
                      <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded">
                        {selectedVolunteer.motivation}
                      </p>
                    </div>
                  </>
                )}

                <Separator />

                {/* Contato de Emergência */}
                <div>
                  <h3 className="font-semibold mb-3">Contato de Emergência</h3>
                  <div className="text-sm">
                    <p>{selectedVolunteer.emergency_contact_name || "-"}</p>
                    <p>{selectedVolunteer.emergency_contact_phone || "-"}</p>
                  </div>
                </div>

                <Separator />

                {/* Ações */}
                <div className="flex justify-end gap-2">
                  {selectedVolunteer.status === "pendente" && (
                    <>
                      <Button
                        variant="outline"
                        className="text-red-600 border-red-300"
                        onClick={() => updateStatus(selectedVolunteer.id, "reprovado")}
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        Reprovar
                      </Button>
                      <Button
                        className="bg-green-600 hover:bg-green-700"
                        onClick={() => updateStatus(selectedVolunteer.id, "aprovado")}
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Aprovar
                      </Button>
                    </>
                  )}
                  {selectedVolunteer.status === "aprovado" && (
                    <Button
                      variant="outline"
                      onClick={() => updateStatus(selectedVolunteer.id, "inativo")}
                    >
                      <UserX className="h-4 w-4 mr-2" />
                      Inativar
                    </Button>
                  )}
                  {selectedVolunteer.status === "inativo" && (
                    <Button
                      className="bg-green-600 hover:bg-green-700"
                      onClick={() => updateStatus(selectedVolunteer.id, "aprovado")}
                    >
                      <UserCheck className="h-4 w-4 mr-2" />
                      Reativar
                    </Button>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

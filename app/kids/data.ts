export type KidBadge = {
  label: "MANÍ" | "VINCULAR" | "LACTOSA";
  bg: string;
  color: string;
};

export type Kid = {
  id: string;
  name: string;
  initials: string;
  avatarBg: string;
  avatarColor: string;
  detail: string;
  badge?: KidBadge;
};

export type LinkedParent = {
  initials: string;
  name: string;
  detail: string;
  badgeLabel: "ACTIVA" | "PENDIENTE";
  badgeBg: string;
  badgeColor: string;
  avatarBg: string;
  avatarColor: string;
};

export type KidProfile = {
  name: string;
  initials: string;
  age: number;
  avatarBg: string;
  avatarColor: string;
  birthDate: string;
  room: string;
  entryDate: string;
  allergiesNote: string;
  parents: LinkedParent[];
};

export const profileSlug = "mateo-fernandez";

export const kids: Kid[] = [
  {
    id: "mateo-fernandez",
    name: "Mateo Fernández",
    initials: "M",
    avatarBg: "#A9D9E8",
    avatarColor: "#1F7A93",
    detail: "3 años · 2 padres vinculados",
    badge: { label: "MANÍ", bg: "#FBD8CC", color: "#D9684A" },
  },
  {
    id: "sofia-mendez",
    name: "Sofía Méndez",
    initials: "S",
    avatarBg: "#F4B8CC",
    avatarColor: "#C44A7A",
    detail: "2 años · 1 padre vinculado",
  },
  {
    id: "benjamin-ruiz",
    name: "Benjamín Ruiz",
    initials: "B",
    avatarBg: "#B9DEC4",
    avatarColor: "#3E8B62",
    detail: "3 años · 2 padres vinculados",
  },
  {
    id: "valentina-soto",
    name: "Valentina Soto",
    initials: "V",
    avatarBg: "#F4DC8E",
    avatarColor: "#9A7B1E",
    detail: "2 años · sin padres vinculados",
    badge: { label: "VINCULAR", bg: "#F9D2DE", color: "#C56486" },
  },
  {
    id: "tomas-diaz",
    name: "Tomás Díaz",
    initials: "T",
    avatarBg: "#C9B6E8",
    avatarColor: "#7B5FC0",
    detail: "3 años · 1 padre vinculado",
    badge: { label: "LACTOSA", bg: "#FBD8CC", color: "#D9684A" },
  },
  {
    id: "emma-castro",
    name: "Emma Castro",
    initials: "E",
    avatarBg: "#F4B8CC",
    avatarColor: "#C44A7A",
    detail: "2 años · 1 padre vinculado",
  },
  {
    id: "lucas-romero",
    name: "Lucas Romero",
    initials: "L",
    avatarBg: "#A9D9E8",
    avatarColor: "#1F7A93",
    detail: "3 años · 1 padre vinculado",
  },
  {
    id: "olivia-vega",
    name: "Olivia Vega",
    initials: "O",
    avatarBg: "#B9DEC4",
    avatarColor: "#3E8B62",
    detail: "2 años · 1 padre vinculado",
  },
];

export const kidProfile: KidProfile = {
  name: "Mateo Fernández",
  initials: "M",
  age: 3,
  avatarBg: "#A9D9E8",
  avatarColor: "#1F7A93",
  birthDate: "12 mar 2022",
  room: "Soles",
  entryDate: "feb 2025",
  allergiesNote:
    "Alergia al maní. Evitar frutos secos. Lleva inhalador en la mochila.",
  parents: [
    {
      initials: "L",
      name: "Lucía Fernández",
      detail: "Mamá · activa",
      badgeLabel: "ACTIVA",
      badgeBg: "#CFEBD8",
      badgeColor: "#3E9B6C",
      avatarBg: "#C9B6E8",
      avatarColor: "#fff",
    },
    {
      initials: "D",
      name: "Diego Fernández",
      detail: "Papá · invitación enviada",
      badgeLabel: "PENDIENTE",
      badgeBg: "#F7E7A6",
      badgeColor: "#9A7B1E",
      avatarBg: "#A9C7E8",
      avatarColor: "#fff",
    },
  ],
};

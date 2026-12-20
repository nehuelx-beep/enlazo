(function () {
  "use strict";

  // Iconos propios (trazo, 24x24). Sin logos de marcas: neutros y ligeros.
  var ICONS = {
    link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
    mail: "M3 6h18v12H3zM3 7l9 7 9-7",
    camera: "M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM16.5 7.5h.01",
    music: "M9 18V6l10-2v12M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM19 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
    play: "M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM10 9l5 3-5 3z",
    cross: "M5 5l14 14M19 5L5 19",
    briefcase: "M4 8h16v11H4zM9 8V5h6v3M4 13h16",
    code: "M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14",
    chat: "M4 5h16v11H9l-5 4z",
    globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"
  };

  window.__BRAND__ = {
    name: "Enlazo",
    tagline: "Tu página personal con todos tus enlaces",

    icons: ICONS,

    // kind: "handle" (usuario → URL base), "url" (dirección completa),
    // "email", "phone" (WhatsApp: solo números con prefijo)
    networks: [
      { id: "instagram", label: "Instagram", kind: "handle", base: "https://instagram.com/", placeholder: "@tuusuario", icon: "camera" },
      { id: "tiktok", label: "TikTok", kind: "handle", base: "https://tiktok.com/@", placeholder: "@tuusuario", icon: "music" },
      { id: "youtube", label: "YouTube", kind: "handle", base: "https://youtube.com/@", placeholder: "@tucanal", icon: "play" },
      { id: "x", label: "X", kind: "handle", base: "https://x.com/", placeholder: "@tuusuario", icon: "cross" },
      { id: "linkedin", label: "LinkedIn", kind: "handle", base: "https://linkedin.com/in/", placeholder: "tu-perfil", icon: "briefcase" },
      { id: "github", label: "GitHub", kind: "handle", base: "https://github.com/", placeholder: "tuusuario", icon: "code" },
      { id: "whatsapp", label: "WhatsApp", kind: "phone", placeholder: "34600123456", icon: "chat" },
      { id: "email", label: "Correo", kind: "email", placeholder: "hola@tudominio.com", icon: "mail" },
      { id: "web", label: "Web", kind: "url", placeholder: "https://tuweb.com", icon: "globe" }
    ],

    // bg puede ser color o degradado. accent = color de botones por defecto.
    themes: [
      { id: "claro", label: "Papel", bg: "#FBF7F1", text: "#1B1A17", muted: "#6B655C", accent: "#E4572E", swatch: "#FBF7F1" },
      { id: "oscuro", label: "Noche", bg: "#141414", text: "#F4F1EA", muted: "#A29C90", accent: "#FF8A5B", swatch: "#141414" },
      { id: "atardecer", label: "Atardecer", bg: "linear-gradient(160deg,#FFD6A5 0%,#FF9AA2 100%)", text: "#2B1020", muted: "#5A2E3F", accent: "#2B1020", swatch: "linear-gradient(160deg,#FFD6A5,#FF9AA2)" },
      { id: "bosque", label: "Bosque", bg: "#14281F", text: "#EAF2E3", muted: "#9DB5A3", accent: "#8FD694", swatch: "#14281F" },
      { id: "lavanda", label: "Lavanda", bg: "linear-gradient(160deg,#EFE9FF 0%,#D5C8FF 100%)", text: "#21183D", muted: "#5A4F7F", accent: "#5B3FD9", swatch: "linear-gradient(160deg,#EFE9FF,#D5C8FF)" },
      { id: "oceano", label: "Océano", bg: "linear-gradient(160deg,#0B3C5D 0%,#1D6E8E 100%)", text: "#F2FAFF", muted: "#B7D4E2", accent: "#7FD8F5", swatch: "linear-gradient(160deg,#0B3C5D,#1D6E8E)" }
    ],

    limits: { links: 20, socials: 8, name: 60, bio: 200, label: 60, url: 500 },

    // Contenido de ejemplo para que la vista previa se vea bien desde el primer segundo.
    defaults: {
      name: "Lucía Fernández",
      bio: "Fotógrafa y viajera. Aquí encuentras todo lo que hago.",
      avatar: "",
      theme: "claro",
      accent: "#E4572E",
      shape: "pill",
      style: "fill",
      credit: false,
      links: [
        { label: "Mi portfolio", url: "https://tuweb.com/portfolio" },
        { label: "Reserva una sesión", url: "https://tuweb.com/reservas" },
        { label: "Mi newsletter mensual", url: "https://tuweb.com/newsletter" }
      ],
      socials: [
        { net: "instagram", value: "@lucia.foto" },
        { net: "youtube", value: "@luciaviaja" },
        { net: "email", value: "hola@tuweb.com" }
      ]
    }
  };
})();

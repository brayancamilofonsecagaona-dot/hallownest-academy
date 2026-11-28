export interface Avatar {
    id: string;
    src: string;
    name: string;
}

export const AVATARS: Avatar[] = [
    { id: "knight", src: "/avatars/knight.png", name: "Caballero" },
    { id: "hornet", src: "/avatars/hornet.png", name: "Hornet" },
    { id: "trobbio", src: "/avatars/trobbio.webp", name: "Trobbio" },
    { id: "flea", src: "/avatars/flea.png", name: "Pulga" },
    { id: "sherma", src: "/avatars/sherma.webp", name: "Sherma" },
    { id: "garmond", src: "/avatars/garmond.webp", name: "Garmond y Zaza" },
    { id: "shakra", src: "/avatars/shakra.webp", name: "Shakra" },
    { id: "larva", src: "/avatars/larva.png", name: "Larva" },
    { id: "zote", src: "/avatars/zote.png", name: "Zote" },
    { id: "pure_vessel", src: "/avatars/pure-vessel.png", name: "Vasija Pura" },
    { id: "quirrel", src: "/avatars/quirrel.png", name: "Quirrel" },
    { id: "radiance", src: "/avatars/radiance.png", name: "Destello" },
];

export const avatarSrc = (id?: string | null): string =>
    AVATARS.find((a) => a.id === id)?.src ?? AVATARS[0].src;

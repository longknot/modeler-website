// The guides live under /docs/ within the documentation site.
export const playground = "https://playground.modelerjs.org/";
export const showcase = playground + "showcase/";
export const docs = "https://docs.modelerjs.org/docs/";
export const github = "https://github.com/longknot/modeler";
export const asset = (path: string) =>
  import.meta.env.BASE_URL.replace(/\/$/, "") + "/" + path;

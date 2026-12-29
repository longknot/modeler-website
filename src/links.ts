// Keep links pointing at the existing deployments during the domain migration.
export const playground = "https://modeler.longknot.com/";
export const showcase = playground + "showcase/";
export const docs = "https://longknot.github.io/modeler-docs/docs/";
export const github = "https://github.com/longknot/modeler";
export const asset = (path: string) =>
  import.meta.env.BASE_URL.replace(/\/$/, "") + "/" + path;

// The guides live under /docs/ within the documentation site.
export const playground = "https://playground.modelerjs.org/";
export const showcase = playground + "showcase/";
export const docs = "https://docs.modelerjs.org/docs/";
export const chatgptPlugin = "https://chatgpt.com/plugins/plugins_6b1c3555571c819181c94e088d4f732c";
export const github = "https://github.com/longknot/modeler";
export const asset = (path: string) =>
  import.meta.env.BASE_URL.replace(/\/$/, "") + "/" + path;

 
const $ = (id) => document.getElementById(id);

const AppState = {
  currentUser: null,
  selectedFileName: "",
  originalBuffer: null,
  generatedBuffer: null,
  stegoBuffer: null,
  bmpMeta: null
};

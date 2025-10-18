// ==============================
// Historial de acciones (Undo/Redo)
// ==============================
let undoStack = [];
let redoStack = [];
let selectedElement = null;

function saveState() {
  const slide = document.getElementById("slide");
  if (!slide) return;
  // Opcional: limitar tamaño del historial para no consumir memoria
  if (undoStack.length > 200) undoStack.shift();
  undoStack.push(slide.innerHTML);
  // Nueva acción -> limpiar redo
  redoStack = [];
}

function undo() {
  if (undoStack.length > 0) {
    const slide = document.getElementById("slide");
    const currentState = slide.innerHTML;
    redoStack.push(currentState);

    const prevState = undoStack.pop();
    slide.innerHTML = prevState;
    // quitar selección porque los nodos cambiaron
    if (selectedElement && selectedElement.classList) selectedElement.classList.remove('selected-element');
    selectedElement = null;
    // re-render de fórmulas
    if (window.MathJax) MathJax.typesetPromise();
  } else {
    alert("No hay más pasos para deshacer.");
  }
}

function redo() {
  if (redoStack.length > 0) {
    const slide = document.getElementById("slide");
    const currentState = slide.innerHTML;
    undoStack.push(currentState);

    const nextState = redoStack.pop();
    slide.innerHTML = nextState;
    if (selectedElement && selectedElement.classList) selectedElement.classList.remove('selected-element');
    selectedElement = null;
    if (window.MathJax) MathJax.typesetPromise();
  } else {
    alert("No hay más pasos para rehacer.");
  }
}

// ==============================
// Selección mejorada (no seleccionar #slide)
// ==============================
document.addEventListener("click", function(e) {
  const slide = document.getElementById("slide");
  if (!slide) return;

  // Si se clickea fuera del slide, no hacemos nada
  if (!slide.contains(e.target)) return;

  // Buscamos el elemento "selectable" más cercano dentro del slide.
  // Esto evita que se seleccione el propio contenedor #slide cuando se clickea en el espacio vacío.
  const selectable = e.target.closest('#slide h1, #slide h2, #slide h3, #slide p, #slide img, #slide .math-container');

  // Limpiar selección previa
  if (selectedElement && selectedElement.classList) {
    selectedElement.classList.remove('selected-element');
  }

  if (selectable && slide.contains(selectable)) {
    selectedElement = selectable;
    selectedElement.classList.add('selected-element');
  } else {
    // Si se hizo clic en un área vacía o en un elemento no seleccionable, deseleccionamos.
    selectedElement = null;
  }
});

// ==============================
// Funciones de edición (Add / Clear / Download)
// ==============================
function addTitle() {
  const title = prompt("Escribe el título:");
  if (title) {
    saveState();
    const h1 = document.createElement("h1");
    h1.innerText = title;
    document.getElementById("slide").appendChild(h1);
  }
}

function addSubtitle() {
  const subtitle = prompt("Escribe el subtítulo:");
  if (subtitle) {
    saveState();
    const h2 = document.createElement("h2");
    h2.innerText = subtitle;
    document.getElementById("slide").appendChild(h2);
  }
}

function addParagraph() {
  const text = prompt("Escribe el párrafo:");
  if (text) {
    saveState();
    const p = document.createElement("p");
    p.innerText = text;
    document.getElementById("slide").appendChild(p);
  }
}

function addLatex() {
  const latex = prompt("Escribe la fórmula LaTeX:");
  if (latex) {
    saveState();
    const container = document.createElement("div");
    container.className = "math-container";
    container.style.textAlign = "center";
    container.style.margin = "15px 0";

    const formulaDiv = document.createElement("div");
    formulaDiv.innerHTML = `\\(${latex}\\)`;

    container.appendChild(formulaDiv);
    document.getElementById("slide").appendChild(container);
    if (window.MathJax) MathJax.typesetPromise([formulaDiv]);
  }
}

function addImage() {
  const url = prompt("URL de la imagen:");
  if (url) {
    saveState();
    const img = document.createElement("img");
    img.src = url;
    img.style.maxWidth = "100%";
    img.style.maxHeight = "300px";
    img.style.display = "block";
    img.style.margin = "10px auto";
    document.getElementById("slide").appendChild(img);
  }
}

function clearSlide() {
  if (confirm("¿Está seguro de que desea eliminar todo el contenido?")) {
    saveState();
    document.getElementById("slide").innerHTML = "";
    if (selectedElement && selectedElement.classList) selectedElement.classList.remove('selected-element');
    selectedElement = null;
  }
}

function downloadHTML() {
  const slideContent = document.getElementById("slide").innerHTML;
  const currentColor = localStorage.getItem('titleColor') || '#004080';
  // (Se conserva tu template de descarga tal y como lo tenías)
  const htmlContent = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Documento Generado</title>
  <script src="https://polyfill.io/v3/polyfill.min.js?features=es6"></script>
  <script src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js"></script>
  <style>
    body {
      font-family: "Segoe UI", Arial, sans-serif;
      background: #f4f4f4;
      color: #333;
      margin: 0;
      padding: 20px;
      line-height: 1.6;
    }
    .container {
      max-width: 900px;
      margin: 2rem auto;
      background: white;
      padding: 2rem;
      border-radius: 8px;
      box-shadow: 0 0 12px rgba(0,0,0,0.15);
      overflow: hidden;
      box-sizing: border-box;
    }
    h1 {
      color: ${currentColor};
      border-left: 5px solid ${currentColor};
      padding-left: 0.5rem;
      margin-top: 0;
      margin-bottom: 1rem;
      word-wrap: break-word;
      overflow-wrap: break-word;
      white-space: normal;
      line-height: 1.3;
    }
    h2 {
      color: ${currentColor};
      border-bottom: 2px solid #ddd;
      padding-bottom: 0.3rem;
      margin-top: 1.5rem;
      margin-bottom: 1rem;
      word-wrap: break-word;
      overflow-wrap: break-word;
      white-space: normal;
      line-height: 1.3;
    }
    h3 {
      color: ${currentColor};
      margin-top: 1rem;
      margin-bottom: 0.5rem;
      word-wrap: break-word;
      overflow-wrap: break-word;
      white-space: normal;
    }
    p {
      text-align: justify;
      word-wrap: break-word;
      overflow-wrap: break-word;
      max-width: 100%;
    }
    div {
      word-wrap: break-word;
      overflow-wrap: break-word;
      max-width: 100%;
    }
    .math-container {
      max-width: 100%;
      overflow-x: auto;
      padding: 10px 0;
    }
    .MathJax, mjx-container {
      max-width: 100% !important;
      overflow-x: auto;
    }
    pre, code {
      white-space: pre-wrap;
      word-wrap: break-word;
      max-width: 100%;
      overflow-x: auto;
    }
  </style>
</head>
<body>
  <div class="container">
    ${slideContent}
  </div>
</body>
</html>`;
  const blob = new Blob([htmlContent], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'documento-generado.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ==============================
// Borrar elemento seleccionado (con protección extra)
// ==============================
function deleteElement() {
  if (!selectedElement) {
    alert("Primero selecciona un elemento dentro del documento.");
    return;
  }

  const slide = document.getElementById("slide");
  // Protección extra: nunca permitir borrar el contenedor principal
  if (selectedElement === slide || selectedElement.id === "slide") {
    alert("No se puede borrar el contenedor principal.");
    return;
  }

  saveState();
  // eliminar y limpiar selección
  if (selectedElement && selectedElement.remove) {
    selectedElement.remove();
  }
  selectedElement = null;
}

// ==============================
// Insertar antes / después del elemento seleccionado
// ==============================
function chooseElementType(callback) {
  const choice = prompt("¿Qué deseas insertar? (titulo, subtitulo, parrafo, latex, imagen)");
  if (!choice) return;

  let newEl = null;

  switch (choice.toLowerCase()) {
    case "titulo":
      const title = prompt("Escribe el título:");
      if (title) {
        newEl = document.createElement("h1");
        newEl.innerText = title;
      }
      break;
    case "subtitulo":
      const subtitle = prompt("Escribe el subtítulo:");
      if (subtitle) {
        newEl = document.createElement("h2");
        newEl.innerText = subtitle;
      }
      break;
    case "parrafo":
      const text = prompt("Escribe el párrafo:");
      if (text) {
        newEl = document.createElement("p");
        newEl.innerText = text;
      }
      break;
    case "latex":
      const latex = prompt("Escribe la fórmula LaTeX:");
      if (latex) {
        newEl = document.createElement("div");
        newEl.className = "math-container";
        newEl.style.textAlign = "center";
        newEl.style.margin = "15px 0";
        const formulaDiv = document.createElement("div");
        formulaDiv.innerHTML = `\\(${latex}\\)`;
        newEl.appendChild(formulaDiv);
      }
      break;
    case "imagen":
      const url = prompt("URL de la imagen:");
      if (url) {
        newEl = document.createElement("img");
        newEl.src = url;
        newEl.style.maxWidth = "100%";
        newEl.style.maxHeight = "300px";
        newEl.style.display = "block";
        newEl.style.margin = "10px auto";
      }
      break;
    default:
      alert("Opción no válida.");
      return;
  }

  if (newEl) {
    saveState();
    callback(newEl);
    // Si insertamos una fórmula, necesitamos re-renderizar
    const formulaChild = newEl.querySelector && newEl.querySelector("div");
    if (formulaChild && window.MathJax) MathJax.typesetPromise([formulaChild]);
  }
}

function insertBeforeElement() {
  if (selectedElement) {
    chooseElementType((newEl) => {
      selectedElement.parentNode.insertBefore(newEl, selectedElement);
    });
  } else {
    alert("Primero selecciona un elemento para insertar antes.");
  }
}

function insertAfterElement() {
  if (selectedElement) {
    chooseElementType((newEl) => {
      selectedElement.parentNode.insertBefore(newEl, selectedElement.nextSibling);
    });
  } else {
    alert("Primero selecciona un elemento para insertar después.");
  }
}

// ==============================
// Editar elemento seleccionado
// ==============================
function editElement() {
  if (!selectedElement) {
    alert("Primero selecciona un elemento para editar.");
    return;
  }

  // Protección: nunca editar el contenedor #slide como si fuera contenido editable
  const slide = document.getElementById("slide");
  if (selectedElement === slide || selectedElement.id === "slide") {
    alert("No se puede editar el contenedor principal.");
    return;
  }

  saveState();

  if (selectedElement.tagName === "H1" || selectedElement.tagName === "H2" || selectedElement.tagName === "P") {
    const newText = prompt("Editar texto:", selectedElement.innerText);
    if (newText !== null) {
      selectedElement.innerText = newText;
    }
  } else if (selectedElement.tagName === "IMG") {
    const newUrl = prompt("Editar URL de la imagen:", selectedElement.src);
    if (newUrl !== null) {
      selectedElement.src = newUrl;
    }
  } else if (selectedElement.classList && selectedElement.classList.contains("math-container")) {
    const inner = selectedElement.querySelector("div");
    // Intentar obtener el texto LaTeX actual (si existe)
    const currentFormula = inner ? inner.innerText.replace(/\\\(|\\\)/g, "") : "";
    const newLatex = prompt("Editar fórmula LaTeX:", currentFormula);
    if (newLatex !== null && inner) {
      inner.innerHTML = `\\(${newLatex}\\)`;
      if (window.MathJax) MathJax.typesetPromise([inner]);
    }
  } else {
    alert("Este tipo de elemento no se puede editar directamente.");
  }
}

// ==============================
// Color de títulos (mantener tu implementación)
// ==============================
function changeTitleColor(color) {
  const titles = document.querySelectorAll('#slide h1, #slide h2, #slide h3');
  titles.forEach(title => {
    title.style.color = color;
    if (title.tagName === 'H1') {
      title.style.borderLeftColor = color;
    }
  });
  document.querySelectorAll('.color-option').forEach(option => {
    option.classList.remove('selected');
  });
  // Si la función se llamó dentro de un onclick inline, event.target debería existir.
  if (typeof event !== 'undefined' && event.target) {
    event.target.classList.add('selected');
  }
  localStorage.setItem('titleColor', color);
}

function applySavedColor() {
  const savedColor = localStorage.getItem('titleColor');
  if (savedColor) {
    changeTitleColor(savedColor);
    // intento de marcar el color guardado (si funciona según tu CSS)
    document.querySelectorAll('.color-option').forEach(option => {
      if (option.style.backgroundColor === savedColor) {
        option.classList.add('selected');
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', function() {
  applySavedColor();
});

function resetTitleColor() {
  const defaultColor = '#004080';
  changeTitleColor(defaultColor);
  localStorage.setItem('titleColor', defaultColor);
}

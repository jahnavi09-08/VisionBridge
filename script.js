const video = document.getElementById("video");
const output = document.getElementById("output");

let model;
let recognition;

// 🎯 Load AI Model
async function loadModel() {
  model = await cocoSsd.load();
  output.innerText = "AI Model Loaded ✅";
}
loadModel();

// 🎥 Start Camera
async function startCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    video.srcObject = stream;
    output.innerText = "Camera started";
  } catch (err) {
    output.innerText = "Camera access denied!";
  }
}

// 🔊 Speak Function (GLOBAL)
function speak(text) {
  const lang = document.getElementById("language").value;

  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = lang;

  window.speechSynthesis.speak(speech);
}

// 🔍 Detect Objects
async function detectObjects() {
  if (!model) {
    output.innerText = "Model loading...";
    return;
  }

  const predictions = await model.detect(video);

  if (predictions.length === 0) {
    output.innerText = "No objects detected";
    speak("I cannot see anything clearly");
    return;
  }

  let result = "";

  predictions.forEach(p => {
    const x = p.bbox[0];

    let position = "";

    if (x < video.width / 3) {
      position = "on your left";
    } 
    else if (x < (2 * video.width) / 3) {
      position = "in front of you";
    } 
    else {
      position = "on your right";
      if (p.class === "person") {
  result += "A person is nearby. ";
}
    }

    result += p.class + " " + position + ". ";
  });

  output.innerText = result;

  speak("Here is what I see. " + result);
 
}

// 🎤 Voice Control
function startVoice() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  recognition = new SpeechRecognition();
  recognition.lang = "en-US";
  recognition.continuous = true;

  recognition.onstart = () => {
    output.innerText = "Listening...";
  };

  recognition.onresult = (event) => {
    const command = event.results[event.results.length - 1][0].transcript.toLowerCase();
    output.innerText = "You said: " + command;

    handleCommand(command);
  };

  recognition.start();

  speak("Voice control activated");
}

// 🧠 Command Handler
function handleCommand(command) {

  if (command.includes("start detection") || command.includes("what is in front")) {
    speak("Detecting objects");
    detectObjects();
  }

  else if (command.includes("stop")) {
    speak("Stopping voice control");
    recognition.stop();
  }

  else if (command.includes("hello")) {
    speak("Hello, I am Vision Bridge. How can I help you?");
  }

  else {
    speak("Sorry, I did not understand");
  }
}
function sendEmergency() {
  speak("Emergency alert activated");

  // simulate alert
  output.innerText = "🚨 Emergency alert sent!";

  // vibration (mobile)
  if (navigator.vibrate) {
    navigator.vibrate([500, 200, 500]);
  }
}
function captureFrame() {
  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  const ctx = canvas.getContext("2d");
  ctx.drawImage(video, 0, 0);

  return canvas.toDataURL("image/jpeg");
}
async function analyzeScene() {

  const image = captureFrame();

  const res = await fetch("http://localhost:3000/analyze", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ image })
  });

  const data = await res.json();

  output.innerText = data.description;
  speak(data.description);
}
else if (command.includes("start the navigation")) {
  speak("Analyzing environment");
  setInterval(analyzeScene, 3000);
}
app.get("/", (req, res) => {
  res.send("Backend is working ✅");
});
status.innerText = "Navigation Active";
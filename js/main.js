
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { Howl } from "howler";

// --- GESTION DE L'ÉCRAN DE CHARGEMENT ---
const loaderElement = document.querySelector(".loader");

function hideLoader() {
    if (loaderElement && !loaderElement.classList.contains("fondu-out")) {
        loaderElement.classList.add("fondu-out");
    }
}

// Sécurité : masque le loader après 3 secondes maximum même si le modèle 3D échoue
setTimeout(hideLoader, 3000);

// --- GESTION DU SON ---
const touches = [];
const sounds = [
    { url: "assets/son/Kalimba_Ad.wav", key: "a", barretteName: "note7" },
    { url: "assets/son/Kalimba_Dd.wav", key: "z", barretteName: "note5" },
    { url: "assets/son/Kalimba_B.wav", key: "e", barretteName: "note3" },
    { url: "assets/son/Kalimba_C.wav", key: "r", barretteName: "note1" },
    { url: "assets/son/Kalimba_Gd.wav", key: "u", barretteName: "note" },
    { url: "assets/son/Kalimba_F.wav", key: "i", barretteName: "note2" },
    { url: "assets/son/Kalimba_Dd_3.wav", key: "o", barretteName: "note4" },
    { url: "assets/son/Kalimba_D_3.wav", key: "p", barretteName: "note6" },
];

sounds.forEach((sound, index) => {
    touches[index] = new Howl({
        src: [sound.url],
    });
});

document.addEventListener("keydown", (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    const soundIndex = sounds.findIndex((s) => s.key === key);

    if (soundIndex !== -1) {
        touches[soundIndex].play();
        console.log(`Note jouée : ${sounds[soundIndex].barretteName}`);
    }
});

// --- CONFIGURATION THREE.JS ---
const settings = {
    wrapper: document.querySelector(".js-canvas-wrapper"),
    canvas: document.querySelector(".js-canvas-3d"),
    raf: window.requestAnimationFrame,
    sizes: {},
};

const threejsOptions = {
    canvas: settings.canvas,
    antialias: true,
};

class Viewer {
    constructor(options) {
        this.canvas = options.canvas;
        this.setRenderer(options);
    }

    populate() {
        // Lumières
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
        this.scene.add(ambientLight);

        const lamp = new THREE.PointLight(0xffeecc, 100);
        lamp.position.set(-6, 10, 1);
        lamp.castShadow = true;
        this.scene.add(lamp);

        // Chargement du modèle 3D
        const gltfLoader = new GLTFLoader();
        gltfLoader.load(
            "assets/3D/kaliba.glb",
            (gltf) => {
                this.kaliba = gltf.scene;
                this.kaliba.scale.set(8, 8, 8);

                this.kaliba.traverse((child) => {
                    if (child.isMesh) {
                        child.castShadow = true;
                        child.receiveShadow = true;
                    }
                });

                this.scene.add(this.kaliba);
                this.render();

                // Masque l'écran de chargement dès que le modèle 3D est prêt
                hideLoader();
            },
            undefined,
            (error) => {
                console.error("Erreur de chargement du fichier 3D :", error);
                hideLoader();
            }
        );
    }

    removeGizmo() {
        if (!this.gizmo) return;
        this.scene.remove(this.gizmo);
        this.gizmo.dispose();
        this.gizmo = null;
        this.render();
    }

    addGizmo(size = 1) {
        this.gizmo = new THREE.AxesHelper(size);
        this.scene.add(this.gizmo);
        this.render();
    }

    render(scene = this.scene, camera = this.camera) {
        this.renderer.render(scene, camera);
    }

    setRenderer(options = {}) {
        this.renderer = new THREE.WebGLRenderer(options);
        this.renderer.shadowMap.enabled = true;

        settings.sizes.w = settings.wrapper.clientWidth || window.innerWidth;
        settings.sizes.h = settings.wrapper.clientHeight || window.innerHeight;

        this.camera = new THREE.PerspectiveCamera(
            75,
            settings.sizes.w / settings.sizes.h,
            1,
            100
        );

        this.camera.position.set(2.5, 4, 0);
        this.camera.lookAt(0, 0, 0);

        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color("#95F5BE");
        this.scene.add(this.camera);

        this.resize();
        this.populate();
    }

    resize() {
        settings.sizes.w = settings.wrapper.clientWidth || window.innerWidth;
        settings.sizes.h = settings.wrapper.clientHeight || window.innerHeight;
        settings.sizes.dpr = Math.min(window.devicePixelRatio, 2);

        settings.canvas.style.aspectRatio = `${settings.sizes.w}/${settings.sizes.h}`;

        this.camera.aspect = settings.sizes.w / settings.sizes.h;
        this.camera.updateProjectionMatrix();

        this.renderer.setSize(settings.sizes.w, settings.sizes.h);
        this.renderer.setPixelRatio(settings.sizes.dpr);

        this.render();
    }
}

const myViewer = new Viewer(threejsOptions);

window.addEventListener("resize", () => {
    myViewer.resize();
});
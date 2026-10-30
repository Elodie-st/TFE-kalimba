
import * as THREE from "https://unpkg.com/three@latest/build/three.module.js";
import { GLTFLoader } from 'https://esm.sh/three/addons/loaders/GLTFLoader.js';
import { Howl } from 'https://cdn.jsdelivr.net/npm/howler@2.2.4/+esm';


//bard de chargement 
const loader = document.querySelector('.loader');

window.addEventListener('load' , () => {
     setTimeout(() => { 
         loader.classList.add('fondu-out');
     }, 9000);
 });



const touches = [];
const sounds = [
    {url: 'assets/son/Kalimba_Ad.wav', key: 'a' , barretteName: 'note7'},
    {url: 'assets/son/Kalimba_Dd.wav', key: 'z', barretteName: 'note5'},
    {url: 'assets/son/Kalimba_B.wav', key: 'e', barretteName: 'note3'},
    {url: 'assets/son/Kalimba_C.wav', key: 'r', barretteName: 'note1'},
    {url: 'assets/son/Kalimba_Gd.wav', key: 'u', barretteName: 'note'},
    {url: 'assets/son/Kalimba_F.wav', key: 'i', barretteName: 'note2'},
    {url: 'assets/son/Kalimba_Dd_3.wav', key: 'o', barretteName: 'note4'},
    {url: 'assets/son/Kalimba_D_3.wav', key: 'p', barretteName: 'note6'},
]

// Le barretName doit correspondre au nom de ta barrette exportée dans Blender.
// Quand tu auras exporté tout ça, au moment de jouer le son (l32), tu joue aussi l'animation de la barrette

//https://cdnjs.cloudflare.com/ajax/libs/howler/2.2.4/howler.min.js
//SON

sounds.forEach((sound, index) => {
    touches[index] = new Howl({
        src: [sound.url]
    });

    document.addEventListener('keydown', (event) => {
        if (event.repeat) return;
        if (event.key === sound.key) {
            touches[index].play();
            console.log('click');
        }
    })
})

// SETTINGS
const settings = {
    wrapper: document.querySelector(".js-canvas-wrapper"),
    canvas: document.querySelector(".js-canvas-3d"),
    raf: window.requestAnimationFrame,
    sizes: {},
};

const threejsOptions = {
    canvas: settings.canvas,
};
//// VIEWER CLASS

class Viewer {
    constructor(options) {
        this.canvas = options.canvas;

        this.setRenderer(options);
    }
    populate() {
        // Tout les éléments à ajouter dans la scene 

        //cube
        // const geometry = new THREE.BoxGeometry(1, 1, 1);
        // const material = new THREE.MeshBasicMaterial({
        //     color: "slateblue",
        // });
        // const mesh = new THREE.Mesh(geometry, material);
        // this.scene.add(mesh);
        //kaliba
        //const lumiere = new THREE.AmbientLight(0xfcf7e8, 0.5) ;
        //this.scene.add(lumiere);

        //const lumiere2 = new THREE.DirectionalLight(0xfcf7e8, 2);
        //lumiere2.position.set (3 , 3, 3);
        //lumiere2.castShadow = true;
        //this.scene.add(lumiere2);
        this.scene.add(new THREE.AmbientLight(0xffffff, 0.8));

        

        const lamp = new THREE.PointLight(0xffeecc, 100);
        lamp.position.set(-6, 10, 1);
        lamp.castShadow = true;
        this.scene.add(lamp);

        // const accent = new THREE.SpotLight(0xff9000, 0.8, 30, Math.PI / 6, 0.2,2);
        // accent.position.set(5,4,3);
        // this.scene.add(accent);
        // this.scene.add(accent.target);

        //la matier de metale



        const loader = new GLTFLoader();
        loader.load("assets/3D/kaliba.glb", (gltf) => {
            this.kaliba = gltf.scene;
            //this.scene.animations = gltf.animations;

            this.kaliba.scale.set(8, 8, 8);

            this.kaliba.traverse((child) => {
                if(child.isMesh){
                    child.castShadow = true;
                    child.receiveShadow = true;
                }
            });

            this.scene.add(this.kaliba)
            

            //console.log(this.scene);
            this.render();
        })

        //console.log(this.scene);

        // Demander un rendu
        //this.render();
    }

    removeGizmo() {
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
        // Crée notre caméra
        // PerspectiveCamera( fov, aspect-ratio, near, far )
        this.camera = new THREE.PerspectiveCamera(
            75,
            // On le calcule avec la taille du wrapper
            settings.sizes.w / settings.sizes.h,
            1,
            100
        );

        // Recule notre camera pour qu'on puisse voir le centre de la scene
        this.camera.position.set (2.5 , 4, 0);

        this.camera.lookAt(0, 0, 0);
        // Crée notre scene et y rajoute notre camera
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color('#95F5BE')
        this.scene.add(this.camera);

        // Change une première fois la taille de notre canvas
        this.resize();

        // Appele la fonction d'ajout d'éléments
        this.populate();
    }

    resize() {
        // Mettre à jour nos settings
        settings.sizes.w = settings.wrapper.clientWidth;
        settings.sizes.h = settings.wrapper.clientHeight;

        // Limite la densité de pixel à 2, pour éviter
        // des problèmes de performances sur des écrans
        // à plus haute densité de pixel.
        settings.sizes.dpr = Math.min(window.devicePixelRatio, 2);

        settings.canvas.style.aspectRatio = `${settings.sizes.w}/${settings.sizes.h}`;

        // Mettre à jour la camera
        this.camera.aspect = settings.sizes.w / settings.sizes.h;
        this.camera.updateProjectionMatrix();

        // Mettre à jour le moteur de rendu
        this.renderer.setSize(settings.sizes.w, settings.sizes.h);
        this.renderer.setPixelRatio(settings.sizes.dpr);

        this.render();
    }
}

const myViewer = new Viewer(threejsOptions);
// myViewer.addGizmo(2);

// Ajouter un event resize et appeler la fonction qui
// gère les changements de tailles
window.addEventListener("resize", () => {
    myViewer.resize();
});

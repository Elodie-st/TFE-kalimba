
import * as THREE from "https://esm.sh/three@0.160.0";
import { GLTFLoader } from "https://esm.sh/three@0.160.0/addons/loaders/GLTFLoader.js";
import { Howl } from "https://esm.sh/howler@2.2.4";


//bard de chargement 
const loader = document.querySelector('.loader');

window.addEventListener('load' , () => {
     setTimeout(() => { 
         loader.classList.add('fondu-out');
     }, 3000);
 });



const touches = [];
const sounds = [
    {url: 'assets/son/Re_6.wav', key: 'q', note:'Re', barretteName: 'note17', animationName: 'Cube.003Action.011'},
    {url: 'assets/son/Si_5.wav', key: 's', note:'Si', barretteName: 'note15', animationName: 'Cube.003Action.010'},
    {url: 'assets/son/Sol_5.wav', key: 'd', note:'Sol', barretteName: 'note13', animationName: 'Cube.003Action.009'},
    {url: 'assets/son/Mi_5.wav', key: 'a' , note:'Mi', barretteName: 'note11', animationName: 'Cube.003Action.008'},
    {url: 'assets/son/Do_5.wav', key: 'z' , note:'Do', barretteName: 'note9', animationName: 'Cube.003Action.007'},
    {url: 'assets/son/La_4.wav', key: 'e' , note:'La', barretteName: 'note7', animationName: 'Cube.006Action'},
    {url: 'assets/son/Fa_4.wav', key: 'r', note:'Fa',  barretteName: 'note5', animationName: 'Cube.005Action'},
    {url: 'assets/son/Re_4.wav', key: 't', note:'Re', barretteName: 'note3', animationName: 'Cube.004Action'},
    {url: 'assets/son/Do_4.wav', key: 'y', note:'Do', barretteName: 'note1', animationName: 'Cube.003Action'},
    {url: 'assets/son/Mi_4.wav', key: 'u', note:'Mi', barretteName: 'note2', animationName: 'Cube.002Action'},
    {url: 'assets/son/Sol_4.wav', key: 'i', note:'Sol', barretteName: 'note4', animationName: 'Cube.007Action'},
    {url: 'assets/son/Si_4.wav', key: 'o', note:'Si', barretteName: 'note6', animationName: 'note6Action'},
    {url: 'assets/son/Re_5.wav', key: 'p', note:'Re', barretteName: 'note8', animationName: 'Cube.003Action.002'},
    {url: 'assets/son/Fa_5.wav', key: 'j', note:'Fa', barretteName: 'note10', animationName: 'Cube.003Action.004'},
    {url: 'assets/son/La_5.wav', key: 'k', note:'La', barretteName: 'note12', animationName: 'Cube.003Action.003'},
    {url: 'assets/son/Do_6.wav', key: 'l', note:'Do', barretteName: 'note14', animationName: 'Cube.003Action.005'},
    {url: 'assets/son/Mi_6.wav', key: 'm', note:'Mi', barretteName: 'note16', animationName: 'Cube.003Action.012'},
]
// Le barretName doit correspondre au nom de ta barrette exportée dans Blender.
// Quand tu auras exporté tout ça, au moment de jouer le son (l32), tu joue aussi l'animation de la barrette

const zoneNote = document.getElementById('affichageNote'); // affichage des nom de note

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
            //ecoute l'animatiion et le son
            myViewer.playAnimation(sound.animationName);
            //affiche le nom de la note
            zoneNote.textContent = sound.note; //on vas recherche dans le tablaux note
            zoneNote.classList.remove('active');//retiirer la'animation qui se jou pour jouer un autre clik
            void zoneNote.offsetWidth; // animer toute les note 
            zoneNote.classList.add('active');//ajoute la nouvelle animation a la note suivente 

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
        this.clock = new THREE.Clock();//pour animer fludement
        
        this.rotationKaliba = { x: 0, y: 0 }; //memorise la position de base , utile ?
        
        window.addEventListener("mousemove", (event) => {
            this.suiviSouris(event); 
        }); //ecouter la souri pour l'animation

        window.addEventListener("mouseout", () => {
            this.rotationKaliba.x = 0; //refaire venir a sa potiton initioale
            this.rotationKaliba.y = 0;
        });

        this.setRenderer(options);
    }

    populate() {
        // Tout les éléments à ajouter dans la scene 
        this.scene.add(new THREE.AmbientLight(0xffffff, 0.8));

        
        const lamp = new THREE.PointLight(0xffeecc, 100);
        lamp.position.set(-6, 10, 1);
        lamp.castShadow = true;
        this.scene.add(lamp);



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
            
            //animation
            this.scene.add(this.kaliba);
            this.animTouche = new THREE.AnimationMixer (this.kaliba);
            this.clips = gltf.animations;

            console.table(this.clips);

            this.animate();

            //console.log(this.scene);
            // Demander un rendu
            this.render();
        })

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
    suiviSouris( event ){
        const x = ( event.clientX / window.innerWidth )* 2 - 1 ;
        const y = -( event.clientY / window.innerHeight )* 2 + 1 ;

        this.rotationKaliba.x = x * 0.2;
        this.rotationKaliba.y = y * 0.2;
    }

    render(scene = this.scene, camera = this.camera) {
        this.renderer.render(scene, camera);
    }
    //animation jouer
    playAnimation(name) {
        if (!this.animTouche) { return; }
    
        // Cherche le nom exacte
        const clip =
            THREE.AnimationClip.findByName(this.clips, name) ||
            this.clips.find((c) => c.name.includes(name));
    
        if (!clip) { return; }
    
        const action = this.animTouche.clipAction(clip);
        action.setLoop(THREE.LoopOnce);
        action.clampWhenFinished = true;
        action.reset().play();
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());

        if(this.kaliba) {
            this.kaliba.rotation.y += (this.rotationKaliba.y - this.kaliba.rotation.y) * 0.05;
            this.kaliba.rotation.x += (this.rotationKaliba.x - this.kaliba.rotation.x) * 0.05;
        }

        if (this.animTouche) this.animTouche.update(this.clock.getDelta()); // animer les langette 
        this.render();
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

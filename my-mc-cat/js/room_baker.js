MyCat.RoomBaker = {
  bakedRoomMesh: null,
  bakedTex: null,

  clear(camera) {
    if (camera && this.bakedRoomMesh) {
      camera.remove(this.bakedRoomMesh);
      if (this.bakedRoomMesh.geometry) this.bakedRoomMesh.geometry.dispose();
      if (this.bakedRoomMesh.material) this.bakedRoomMesh.material.dispose();
    }
    if (this.bakedTex) {
      this.bakedTex.dispose();
      this.bakedTex = null;
    }
    this.bakedRoomMesh = null;
  },

  bake(group) {
    const renderer = MyCat.Main && MyCat.Main.renderer;
    const camera = MyCat.Main && MyCat.Main.camera;
    const scene = MyCat.Main && MyCat.Main.scene;
    if (!renderer || !camera || !scene) return;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const tempScene = new THREE.Scene();
    const keepIn3D = [];

    while (group.children.length) {
      const ch = group.children[0];
      group.remove(ch);
      if (ch.userData && ch.userData.keep3D) {
        keepIn3D.push(ch);
      } else {
        tempScene.add(ch);
      }
    }

    const oldTarget = renderer.getRenderTarget();
    const oldClearAlpha = renderer.getClearAlpha();

    const rt = new THREE.WebGLRenderTarget(w, h, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.NearestFilter,
      format: THREE.RGBAFormat
    });

    renderer.setClearAlpha(0);
    renderer.setRenderTarget(rt);
    renderer.clear();
    renderer.render(tempScene, camera);

    renderer.setRenderTarget(oldTarget);
    renderer.setClearAlpha(oldClearAlpha);

    tempScene.traverse(obj => {
      if (obj.isMesh && obj.geometry && obj.geometry !== MyCat.RoomBlocks.unitCubeGeo) {
        obj.geometry.dispose();
      }
    });

    this.bakedTex = rt.texture;
    // d = 6.2: позади нотного блока даже при отдалении мобильной камеры, но перед улицей за окном
    const d = 6.2;
    const vH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * d;
    const vW = vH * camera.aspect;

    const mat = new THREE.MeshBasicMaterial({
      map: this.bakedTex,
      transparent: true,
      alphaTest: 0.5,
      depthWrite: true
    });
    this.bakedRoomMesh = new THREE.Mesh(new THREE.PlaneGeometry(vW, vH), mat);
    this.bakedRoomMesh.position.set(0, 0, -d);

    if (!camera.parent) scene.add(camera);
    camera.add(this.bakedRoomMesh);
    keepIn3D.forEach(ch => group.add(ch));
  }
};

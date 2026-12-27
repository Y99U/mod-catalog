MyCat.RoomBaker = {
  bakedRoomMesh: null,
  bakedTex: null,

  areTexturesReady(rootObj) {
    let ready = true;
    rootObj.traverse(obj => {
      if (!obj.isMesh || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (m.map && m.map.image) {
          const img = m.map.image;
          if (img instanceof HTMLImageElement && (!img.complete || img.naturalWidth === 0)) {
            ready = false;
            return;
          }
        }
      }
    });
    return ready;
  },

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

    // 1080px + LinearFilter убирают "лесенки" по краям блоков и остаются лёгкими для телефонов 2015+ года
    const maxSide = 1080;
    const scale = Math.min(1, maxSide / Math.max(window.innerWidth, window.innerHeight));
    const w = Math.max(320, Math.round(window.innerWidth * scale));
    const h = Math.max(320, Math.round(window.innerHeight * scale));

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
      magFilter: THREE.LinearFilter,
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

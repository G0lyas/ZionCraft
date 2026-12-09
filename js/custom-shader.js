/* =========================================
   MINE LUIZ - SISTEMA DE SHADERS PERSONALIZADOS
========================================= */

(() => {
    let shaderCode = null;
    let customMaterial = null;

    const fileInput = document.getElementById("shaderFile");
    const applyButton = document.getElementById("applyShader");
    const removeButton = document.getElementById("removeShader");
    const status = document.getElementById("shaderStatus");

    if (!fileInput || !applyButton || !removeButton) {
        console.error("Controles de shader não encontrados.");
        return;
    }

    const originalSetQuality = FX.setQuality;
    const originalRun = FX.run;

    function setStatus(message) {
        if (status) status.textContent = message;
    }

    function installShader() {
        if (!shaderCode || !FX.post || !FX.pF) {
            setStatus("Pós-processamento indisponível.");
            return false;
        }

        if (customMaterial) {
            customMaterial.dispose();
            customMaterial = null;
        }

        customMaterial = new THREE.ShaderMaterial({
            uniforms: {
                tSrc: { value: null },
                uRes: { value: new THREE.Vector2(1, 1) },
                uTime: { value: FX.t }
            },

            vertexShader: GL.fsV,
            fragmentShader: shaderCode,

            depthTest: false,
            depthWrite: false
        });

        FX.pF.dispose();
        FX.pF = customMaterial;

        setStatus("Shader instalado.");
        return true;
    }

    // Reinstala o shader quando a qualidade gráfica mudar.
    FX.setQuality = function (...args) {
        const result = originalSetQuality.apply(this, args);

        if (shaderCode && FX.post && FX.pF) {
            installShader();
        }

        return result;
    };

    // Atualiza o tempo antes de executar o shader.
    FX.run = function (material, target) {
        if (material === FX.pF && material.uniforms.uTime) {
            material.uniforms.uTime.value = FX.t;
        }

        return originalRun.call(this, material, target);
    };

    // Carregar arquivo GLSL.
    fileInput.addEventListener("change", () => {
        const file = fileInput.files[0];
        if (!file) return;

        if (!file.name.toLowerCase().endsWith(".glsl")) {
            setStatus("Selecione um arquivo GLSL.");
            return;
        }

        const reader = new FileReader();

        reader.onload = () => {
            shaderCode = reader.result;
            setStatus("Shader carregado: " + file.name);
        };

        reader.onerror = () => {
            setStatus("Erro ao ler o arquivo.");
        };

        reader.readAsText(file);
    });

    // Aplicar shader.
    applyButton.addEventListener("click", () => {
        if (!shaderCode) {
            setStatus("Escolha um shader primeiro.");
            return;
        }

        try {
            if (!FX.post) {
                setStatus("Ative gráficos com pós-processamento.");
                return;
            }

            installShader();
        } catch (error) {
            console.error("Erro no shader:", error);
            setStatus("Erro ao instalar shader.");
        }
    });

    // Remover shader.
    removeButton.addEventListener("click", () => {
        shaderCode = null;

        if (customMaterial) {
            customMaterial.dispose();
            customMaterial = null;
        }

        originalSetQuality.call(FX, FX.q, true);

        setStatus("Shader removido.");
    });

})();
// ==UserScript==
// @name         Occult Operations Model Code Exporter
// @namespace    occult-operations-model-code-exporter
// @version      1.0.0
// @description  Adds support for exporting bde projects to model code for occult operations.
// @author       JustAHuman
// @logo_url     https://avatars.githubusercontent.com/u/65748158?v=4
// ==/UserScript==

(() => {
    window.addEventListener('bde:started', () => {
        const api = window.editorAPI;
        const exportButton = api.addButtonExportMenu({
            id: 'occult-operations-model-code-exporter.export',
            title: 'Copy Occult Operations Model Code to clipboard',
            icon: 'icon-download',
            async onClick() {
                const blocks = api.find("isBlockDisplay");
                const items = api.find("isItemDisplay");
                const texts = api.find("isTextDisplay");
                var code = "new ModelBuilder()"
                for (const block of blocks) {
                    const blockName = block._blockState.name
                    var blockData = `.material(Material.${blockName.replace("minecraft:", "").toUpperCase()})`;
                    if (block._blockState.variant && Object.keys(block._blockState.variant).length > 0) {
                        const variant = Object.entries(block._blockState.variant).filter(([key, value]) => {
                            return block.defaultBlockState.variant[key] !== value;
                        });
                        if (variant.length > 0) {
                            blockData = `.blockData(Bukkit.createBlockData(\"${blockName}[${variant.map(([key, value]) => `${key}=${value}`).join(',')}]\"))`;
                        }
                    }
                    code += `
    .add(\"${block.objectName}\", new ModelCuboid()
        ${blockData}`;
                    const transform = displayTransform(block);
                    var position = { x: transform.position.x + 0.5, y: transform.position.y, z: transform.position.z + 1 };
                    if (!isDefaultPosition(position)) {
                        position = exportVector(position); 
                        code += `
        .translate(${position.x}, ${position.y}, ${position.z})`;
                    }
                    if (!isDefaultRotation(transform)) {
                        const rotation = exportVector(transform.rotation, true);
                        code += `
        .rotate(${rotation.x}, ${rotation.y}, ${rotation.z})`;
                    }
                    if (!isDefaultScale(transform)) {
                        const scale = exportVector(transform.scale);
                        code += `
        .scale(${scale.x}, ${scale.y}, ${scale.z})`;
                    }
                    if (!isDefaultBrightness(block)) {
                        code += `
        .brightness(${block.brightness.sky}, ${block.brightness.block})`;
                    }
                    if (!isDefaultGlowColor(block)) {
                        code += `
        .glowColor(${block.glowColor})`;
                    }
                    code += `)`;
                }
                for (const item of items) {
                    const itemName = item._itemState.name
                    var itemData = `.material(Material.${itemName.replace("minecraft:", "").toUpperCase()})`;
                    if (item._itemState.components && Object.keys(item._itemState.components).length > 0) {
                        const itemModelComponent = item._itemState.components["minecraft:item_model"];
                        if (itemModelComponent) {
                            itemData = `.itemStack(ItemStackBuilder.of(Material.${itemName.replace("minecraft:", "").toUpperCase()}).set(DataComponentTypes.ITEM_MODEL, ${namespacedKey(itemModelComponent)}).getStack())`;
                        }
                    }
                    code += `
    .add(\"${item.objectName}\", new ModelItem()
        ${itemData}`;
                    const displayVariant = item._itemState.variant["display"];
                    if (displayVariant && displayVariant.toUpperCase() !== "NONE") {
                        code += `
        .displayTransform(ItemDisplay.ItemDisplayTransform.${displayVariant.toUpperCase()})`;
                    }
                    const transform = displayTransform(item);
                    if (!isDefaultPositionT(transform)) {
                        const position = exportVector(transform.position);
                        code += `
        .translate(${position.x}, ${position.y}, ${position.z})`;
                    }
                    if (!isDefaultRotation(transform)) {
                        const rotation = exportVector(transform.rotation, true);
                        code += `
        .rotate(${rotation.x}, ${rotation.y}, ${rotation.z})`;
                    }
                    if (!isDefaultScale(transform)) {
                        const scale = exportVector(transform.scale);
                        code += `
        .scale(${scale.x}, ${scale.y}, ${scale.z})`;
                    }
                    if (!isDefaultBrightness(item)) {
                        code += `
        .brightness(${item.brightness.sky}, ${item.brightness.block})`;
                    }
                    if (!isDefaultGlowColor(item)) {
                        code += `
        .glowColor(${item.glowColor})`;
                    }
                    code += `)`;
                }
                for (const text of texts) {
                    const textArgs = {
                        color: text._options.color,
                        bold: text._options.bold,
                        italic: text._options.italic,
                        underline: text._options.underline,
                        strikeThrough: text._options.strikeThrough,
                        obfuscated: text._options.obfuscated,
                        font: text._options.font
                    };
                    const entityArgs = {
                        alpha: text._options.alpha,
                        backgroundColor: text._options.backgroundColor,
                        backgroundAlpha: text._options.backgroundAlpha,
                        lineLength: text._options.lineLength,
                        align: text._options.align
                    };
                    var textData = `.text(Component.empty())`;
                    if (isDefaultTextOptions(textArgs)) {
                        if (text.spriteState) {
                            textData = `.sprite(${namespacedKey(text.spriteState.atlas)}, ${namespacedKey(text.spriteState.sprite)})`;
                        } else {
                            textData = `.text(Component.text(\"${text._text}\"))`;
                        }
                    } else {
                        var component = ``
                        if (text.spriteState) {
                            component = `Component.object(ObjectContents.sprite(${namespacedKey(text.spriteState.atlas)}, ${namespacedKey(text.spriteState.sprite)}))`;
                        } else {
                            component = `Component.text(\"${text._text}\")`;
                        }
                        if (textArgs.color !== "#ffffff") {
                            component += `.color(TextColor.fromHexString(\"${textArgs.color}\"))`;
                        }
                        var decorations = [];
                        if (textArgs.bold) {
                            decorations.push(`TextDecoration.BOLD`);
                        }
                        if (textArgs.italic) {
                            decorations.push(`TextDecoration.ITALIC`);
                        }
                        if (textArgs.underline) {
                            decorations.push(`TextDecoration.UNDERLINED`);
                        }
                        if (textArgs.strikeThrough) {
                            decorations.push(`TextDecoration.STRIKETHROUGH`);
                        }
                        if (textArgs.obfuscated) {
                            decorations.push(`TextDecoration.OBFUSCATED`);
                        }
                        if (decorations.length > 0) {
                            component += `.decorate(${decorations.join(', ')})`;
                        }
                        if (textArgs.font !== "minecraft:default") {
                            component += `.font(${namespacedKey(textArgs.font)})`;
                        }
                        textData = `.text(${component})`;
                    }
                    code += `
    .add(\"${text.objectName}\", new ModelText()
        ${textData}`;
                    if (entityArgs.alpha !== 1) {
                        code += `
        .textOpacity(${Math.round(entityArgs.alpha * 255)})`;
                    }
                    if (text.spriteState || entityArgs.backgroundColor !== "#000000" || entityArgs.backgroundAlpha !== 0) {
                        const backgroundColor = entityArgs.backgroundColor;
                        const backgroundAlpha = text.spriteState ? 0 : Math.round(entityArgs.backgroundAlpha * 255);
                        const backgroundColorRGB = [
                            parseInt(backgroundColor.substring(1, 3), 16),
                            parseInt(backgroundColor.substring(3, 5), 16),
                            parseInt(backgroundColor.substring(5, 7), 16)
                        ];
                        if (backgroundAlpha === 0 && backgroundColorRGB[0] === 0 && backgroundColorRGB[1] === 0 && backgroundColorRGB[2] === 0) {
                            code += `
        .backgroundColor(Color.fromARGB(0))`;
                        } else {
                            code += `
        .backgroundColor(Color.fromARGB(${backgroundAlpha}, ${backgroundColorRGB[0]}, ${backgroundColorRGB[1]}, ${backgroundColorRGB[2]}))`;
                        }
                    }
                    if (text.spriteState || entityArgs.lineLength !== 200) {
                        code += `
        .lineWidth(${text.spriteState ? 8 : entityArgs.lineLength})`;
                    }
                    if (entityArgs.align !== "center") {
                        code += `
        .textAlignment(TextDisplay.TextAlignment.${entityArgs.align.toUpperCase()})`;
                    }
                    const transform = displayTransform(text);
                    if (!isDefaultPositionT(transform)) {
                        const position = exportVector(text.spriteState ? spritePosition(transform) : transform.position);
                        code += `
        .translate(${position.x}, ${position.y}, ${position.z})`;
                    }
                    if (!isDefaultRotation(transform)) {
                        const rotation = exportVector(text.spriteState ? spriteRotation(transform) : transform.rotation, true);
                        code += `
        .rotate(${rotation.x}, ${rotation.y}, ${rotation.z})`;
                    }
                    if (!isDefaultScale(transform)) {
                        const scale = exportVector(text.spriteState ? spriteScale(transform) : transform.scale);
                        code += `
        .scale(${scale.x}, ${scale.y}, ${scale.z})`;
                    }
                    if (!isDefaultBrightness(text)) {
                        code += `
        .brightness(${text.brightness.sky}, ${text.brightness.block})`;
                    }
                    if (!isDefaultGlowColor(text)) {
                        code += `
        .glowColor(${text.glowColor})`;
                    }
                    code += `)`;
                }
                code += `;`

                await navigator.clipboard.writeText(code);
                alert("Occult Operations Model Code copied to clipboard.");
            }
        });
    })

    function namespacedKey(key) {
        if (key.startsWith("minecraft:")) {
            return `NamespacedKey.minecraft("${key.substring(10)}")`;
        }
        return `NamespacedKey.fromString("${key}")`;
    }

    function displayTransform(display) {
        var position = display.position;
        var rotation = display.rotation;
        var scale = display.scale;
        var parent = display.parent;
        var spriteState = display.spriteState;
        while (parent.name !== "Project") {
            position = { x: position.x + parent.position.x, y: position.y + parent.position.y, z: position.z + parent.position.z };
            rotation = { x: rotation.x + parent.rotation.x, y: rotation.y + parent.rotation.y, z: rotation.z + parent.rotation.z, _order: rotation._order, isEuler: rotation.isEuler };
            scale = { x: scale.x * parent.scale.x, y: scale.y * parent.scale.y, z: scale.z * parent.scale.z };
            parent = parent.parent;
        }
        return { position: position, rotation: rotation, scale: scale, spriteState: spriteState };
    }

    function isDefaultPositionT(transform) {
        return isDefaultPosition(transform.position) && !transform.spriteState;
    }

    function isDefaultPosition(position) {
        return position.x === 0 && position.y === 0 && position.z === 0;
    }

    function isDefaultRotation(transform) {
        return transform.rotation.x === 0 && transform.rotation.y === 0 && transform.rotation.z === 0 && transform.rotation._order === "XYZ" && transform.rotation.isEuler === true
            && !transform.spriteState;
    }

    function isDefaultScale(transform) {
        return transform.scale.x === 1 && transform.scale.y === 1 && transform.scale.z === 1
            && !transform.spriteState;
    }

    function isDefaultBrightness(display) {
        return display.brightness.sky === 15 && display.brightness.block === 0;
    }

    function isDefaultGlowColor(display) {
        return !display.glowColor || display.glowColor === false;
    }

    function isDefaultTextOptions(textArgs) {
        return (textArgs.color === "#ffffff" || textArgs.color === "#FFFFFF") && textArgs.bold === false && textArgs.italic === false && textArgs.underline === false && textArgs.strikeThrough === false && textArgs.obfuscated === false;
    }

    function spriteMatrixAdjustment(transform) {
        const T = window.THREE;
        const rotation = new T.Euler(transform.rotation.x, transform.rotation.y, transform.rotation.z, transform.rotation._order);
        const originMatrix = new T.Matrix4().compose(
            new T.Vector3(transform.position.x, transform.position.y, transform.position.z),
            new T.Quaternion().setFromEuler(rotation),
            new T.Vector3(transform.scale.x, transform.scale.y, transform.scale.z)
        );
        const spriteMatrix = new T.Matrix4()
            .multiply(originMatrix)
            .multiply(new T.Matrix4().makeTranslation(-0.125, -0.75, 0))
            .multiply(new T.Matrix4().makeScale(5, 5, 5));
        const spritePosition = new T.Vector3();
        const spriteQuaternion = new T.Quaternion();
        const spriteRotation = new T.Euler();
        const spriteScale = new T.Vector3();
        spriteMatrix.decompose(spritePosition, spriteQuaternion, spriteScale);
        spriteRotation.setFromQuaternion(spriteQuaternion, rotation._order);
        return { position: spritePosition, rotation: spriteRotation, scale: spriteScale };
    }

    function spritePosition(transform) {
        return spriteMatrixAdjustment(transform).position;
    }

    function spriteRotation(transform) {
        return spriteMatrixAdjustment(transform).rotation;
    }

    function spriteScale(transform) {
        return spriteMatrixAdjustment(transform).scale;
    }

    const piFactors = {}
    for (let i = 1; i <= 64; i++) {
        const factor = i / 32;
        const angle = Math.PI * factor;
        piFactors[angle] = factor;
    }

    function exportNumber(value, isRotation = false) {
        const precision = 6;
        const factor = Math.pow(10, precision);
        const roundedValue = Math.round(value * factor) / factor;
        if (isRotation) {
            for (const [angle, factor] of Object.entries(piFactors)) {
                if (Math.abs(Math.abs(roundedValue) - angle) < 1e-5) {
                    const sign = roundedValue < 0 ? "-" : "";
                    if (factor === 1) {
                        return `${sign}Math.PI`;
                    } else if (factor < 1) {
                        return `${sign}Math.PI / ${1 / factor}`;
                    } else {
                        return `${sign}Math.PI * ${factor}`;
                    }
                }
            }
        }
        return roundedValue;
    }

    function exportVector(vector, isRotation = false) {
        return {
            x: exportNumber(vector.x, isRotation),
            y: exportNumber(vector.y, isRotation),
            z: exportNumber(vector.z, isRotation)
        };
    }
})();
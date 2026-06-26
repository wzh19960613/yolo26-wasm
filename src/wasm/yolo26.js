/* @ts-self-types="./yolo26.d.ts" */

/**
 * One classification score returned by the WASM API.
 */
export class Classification {
    static __wrap(ptr) {
        const obj = Object.create(Classification.prototype);
        obj.__wbg_ptr = ptr;
        ClassificationFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        ClassificationFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_classification_free(ptr, 0);
    }
    /**
     * Returns the numeric class id.
     * @returns {number}
     */
    get classId() {
        const ret = wasm.wasmclassification_classId(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * Returns the class probability in `[0, 1]`.
     * @returns {number}
     */
    get confidence() {
        const ret = wasm.wasmclassification_confidence(this.__wbg_ptr);
        return ret;
    }
}
if (Symbol.dispose) Classification.prototype[Symbol.dispose] = Classification.prototype.free;

/**
 * Indexed classification collection returned by the WASM API.
 */
export class Classifications {
    static __wrap(ptr) {
        const obj = Object.create(Classifications.prototype);
        obj.__wbg_ptr = ptr;
        ClassificationsFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        ClassificationsFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_classifications_free(ptr, 0);
    }
    /**
     * Returns one class score by index.
     * @param {number} index
     * @returns {Classification}
     */
    get(index) {
        const ret = wasm.wasmclassifications_get(this.__wbg_ptr, index);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return Classification.__wrap(ret[0]);
    }
    /**
     * Returns whether the collection is empty.
     * @returns {boolean}
     */
    isEmpty() {
        const ret = wasm.wasmclassifications_isEmpty(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * Returns the number of class scores.
     * @returns {number}
     */
    len() {
        const ret = wasm.wasmclassifications_len(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * Returns a flat `[class_id, confidence, ...]` vector, sorted by
     * descending confidence.
     * @returns {Float32Array}
     */
    toFlatArray() {
        const ret = wasm.wasmclassifications_toFlatArray(this.__wbg_ptr);
        var v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
}
if (Symbol.dispose) Classifications.prototype[Symbol.dispose] = Classifications.prototype.free;

/**
 * Loads SafeTensors/`.pt` bytes into an opaque classification model.
 */
export class ClassifyModel {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        ClassifyModelFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_classifymodel_free(ptr, 0);
    }
    /**
     * Creates a classification model from in-memory checkpoint bytes.
     * @param {Uint8Array} bytes
     * @param {Config} config
     */
    constructor(bytes, config) {
        const ptr0 = passArray8ToWasm0(bytes, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        _assertClass(config, Config);
        const ret = wasm.classifymodel_load(ptr0, len0, config.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        ClassifyModelFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * Runs image classification on an RGB pixel buffer, returning every class
     * score sorted by descending confidence.
     * @param {Uint8Array} pixels
     * @param {number} width
     * @param {number} height
     * @returns {Classifications}
     */
    predict_rgb(pixels, width, height) {
        const ptr0 = passArray8ToWasm0(pixels, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.classifymodel_predict_rgb(this.__wbg_ptr, ptr0, len0, width, height);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return Classifications.__wrap(ret[0]);
    }
    /**
     * Runs image classification on an RGBA pixel buffer (alpha discarded).
     * @param {Uint8Array} pixels
     * @param {number} width
     * @param {number} height
     * @returns {Classifications}
     */
    predict_rgba(pixels, width, height) {
        const ptr0 = passArray8ToWasm0(pixels, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.classifymodel_predict_rgba(this.__wbg_ptr, ptr0, len0, width, height);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return Classifications.__wrap(ret[0]);
    }
}
if (Symbol.dispose) ClassifyModel.prototype[Symbol.dispose] = ClassifyModel.prototype.free;

/**
 * JS-facing model configuration that resolves to a native task config.
 *
 * Holds the serializable selection (task kind, scale, square input size, label
 * count, keypoint count and a [`DeviceSpec`]) so it can live on the JS side
 * without a backend-specific candle device handle.
 */
export class Config {
    static __wrap(ptr) {
        const obj = Object.create(Config.prototype);
        obj.__wbg_ptr = ptr;
        ConfigFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        ConfigFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_config_free(ptr, 0);
    }
    /**
     * Returns the device index (0 for CPU).
     * @returns {number}
     */
    get deviceIndex() {
        const ret = wasm.config_deviceIndex(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * Returns the device kind as a string ("cpu", "cuda", or "metal").
     * @returns {string}
     */
    get deviceKind() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.config_deviceKind(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * Creates a model config for the given task with CPU device and sensible
     * defaults. `task` is one of `"detect"`, `"segment"`, `"semantic"`,
     * `"classify"`, `"pose"`, `"obb"`, `"yoloe-visual"`, `"yoloe-pf"`.
     * @param {string} task
     */
    constructor(task) {
        const ptr0 = passStringToWasm0(task, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.config_new(ptr0, len0);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        ConfigFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * Returns the task kind as its stable lowercase name.
     * @returns {string}
     */
    get taskKind() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.config_taskKind(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * Returns a copy configured to run on the CPU.
     * @returns {Config}
     */
    withCpuDevice() {
        const ret = wasm.config_withCpuDevice(this.__wbg_ptr);
        return Config.__wrap(ret);
    }
    /**
     * Returns a copy configured to run on a CUDA device by index.
     * @param {number} index
     * @returns {Config}
     */
    withCudaDevice(index) {
        const ret = wasm.config_withCudaDevice(this.__wbg_ptr, index);
        return Config.__wrap(ret);
    }
    /**
     * Returns a copy with the given square input size.
     * @param {number} input_size
     * @returns {Config}
     */
    withInputSize(input_size) {
        const ret = wasm.config_withInputSize(this.__wbg_ptr, input_size);
        return Config.__wrap(ret);
    }
    /**
     * Returns a copy with the given keypoint count (pose only).
     * @param {number} keypoints_count
     * @returns {Config}
     */
    withKeypointsCount(keypoints_count) {
        const ret = wasm.config_withKeypointsCount(this.__wbg_ptr, keypoints_count);
        return Config.__wrap(ret);
    }
    /**
     * Returns a copy with the given class label count.
     * @param {number} labels_count
     * @returns {Config}
     */
    withLabelsCount(labels_count) {
        const ret = wasm.config_withLabelsCount(this.__wbg_ptr, labels_count);
        return Config.__wrap(ret);
    }
    /**
     * Returns a copy configured to run on a Metal device by index.
     * @param {number} index
     * @returns {Config}
     */
    withMetalDevice(index) {
        const ret = wasm.config_withMetalDevice(this.__wbg_ptr, index);
        return Config.__wrap(ret);
    }
    /**
     * Returns a copy with the given model scale.
     * @param {Scale} scale
     * @returns {Config}
     */
    withScale(scale) {
        const ret = wasm.config_withScale(this.__wbg_ptr, scale);
        return Config.__wrap(ret);
    }
    /**
     * Returns a copy configured for a different task.
     * @param {string} task
     * @returns {Config}
     */
    withTask(task) {
        const ptr0 = passStringToWasm0(task, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.config_withTask(this.__wbg_ptr, ptr0, len0);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return Config.__wrap(ret[0]);
    }
}
if (Symbol.dispose) Config.prototype[Symbol.dispose] = Config.prototype.free;

/**
 * Loads SafeTensors/`.pt` bytes into an opaque detection model.
 */
export class DetectModel {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        DetectModelFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_detectmodel_free(ptr, 0);
    }
    /**
     * Creates a detection model from in-memory checkpoint bytes.
     * @param {Uint8Array} bytes
     * @param {Config} config
     */
    constructor(bytes, config) {
        const ptr0 = passArray8ToWasm0(bytes, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        _assertClass(config, Config);
        const ret = wasm.detectmodel_load(ptr0, len0, config.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        DetectModelFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * Runs detection on an RGB pixel buffer.
     * @param {Uint8Array} pixels
     * @param {number} width
     * @param {number} height
     * @param {FilterOption} inference
     * @returns {Detections}
     */
    predict_rgb(pixels, width, height, inference) {
        const ptr0 = passArray8ToWasm0(pixels, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        _assertClass(inference, FilterOption);
        const ret = wasm.detectmodel_predict_rgb(this.__wbg_ptr, ptr0, len0, width, height, inference.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return Detections.__wrap(ret[0]);
    }
    /**
     * Runs detection on an RGBA pixel buffer (alpha discarded).
     * @param {Uint8Array} pixels
     * @param {number} width
     * @param {number} height
     * @param {FilterOption} inference
     * @returns {Detections}
     */
    predict_rgba(pixels, width, height, inference) {
        const ptr0 = passArray8ToWasm0(pixels, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        _assertClass(inference, FilterOption);
        const ret = wasm.detectmodel_predict_rgba(this.__wbg_ptr, ptr0, len0, width, height, inference.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return Detections.__wrap(ret[0]);
    }
    /**
     * Runs SAHI sliced detection on an RGB pixel buffer.
     * @param {Uint8Array} pixels
     * @param {number} width
     * @param {number} height
     * @param {FilterOption} inference
     * @param {SahiOptions} sahi
     * @returns {Detections}
     */
    predict_sahi_rgb(pixels, width, height, inference, sahi) {
        const ptr0 = passArray8ToWasm0(pixels, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        _assertClass(inference, FilterOption);
        _assertClass(sahi, SahiOptions);
        const ret = wasm.detectmodel_predict_sahi_rgb(this.__wbg_ptr, ptr0, len0, width, height, inference.__wbg_ptr, sahi.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return Detections.__wrap(ret[0]);
    }
    /**
     * Runs SAHI sliced detection on an RGBA pixel buffer (alpha discarded).
     * @param {Uint8Array} pixels
     * @param {number} width
     * @param {number} height
     * @param {FilterOption} inference
     * @param {SahiOptions} sahi
     * @returns {Detections}
     */
    predict_sahi_rgba(pixels, width, height, inference, sahi) {
        const ptr0 = passArray8ToWasm0(pixels, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        _assertClass(inference, FilterOption);
        _assertClass(sahi, SahiOptions);
        const ret = wasm.detectmodel_predict_sahi_rgba(this.__wbg_ptr, ptr0, len0, width, height, inference.__wbg_ptr, sahi.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return Detections.__wrap(ret[0]);
    }
}
if (Symbol.dispose) DetectModel.prototype[Symbol.dispose] = DetectModel.prototype.free;

/**
 * One detection returned by the WASM API.
 */
export class Detection {
    static __wrap(ptr) {
        const obj = Object.create(Detection.prototype);
        obj.__wbg_ptr = ptr;
        DetectionFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        DetectionFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_detection_free(ptr, 0);
    }
    /**
     * Returns the numeric class id.
     * @returns {number}
     */
    get classId() {
        const ret = wasm.wasmdetection_classId(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * Returns the detection confidence.
     * @returns {number}
     */
    get confidence() {
        const ret = wasm.wasmdetection_confidence(this.__wbg_ptr);
        return ret;
    }
    /**
     * Returns the box height.
     * @returns {number}
     */
    get height() {
        const ret = wasm.wasmdetection_height(this.__wbg_ptr);
        return ret;
    }
    /**
     * Returns the box width.
     * @returns {number}
     */
    get width() {
        const ret = wasm.wasmdetection_width(this.__wbg_ptr);
        return ret;
    }
    /**
     * Returns the left coordinate.
     * @returns {number}
     */
    get x() {
        const ret = wasm.wasmdetection_x(this.__wbg_ptr);
        return ret;
    }
    /**
     * Returns the top coordinate.
     * @returns {number}
     */
    get y() {
        const ret = wasm.wasmdetection_y(this.__wbg_ptr);
        return ret;
    }
}
if (Symbol.dispose) Detection.prototype[Symbol.dispose] = Detection.prototype.free;

/**
 * Indexed detection collection returned by the WASM API.
 */
export class Detections {
    static __wrap(ptr) {
        const obj = Object.create(Detections.prototype);
        obj.__wbg_ptr = ptr;
        DetectionsFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        DetectionsFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_detections_free(ptr, 0);
    }
    /**
     * Returns one detection by index.
     * @param {number} index
     * @returns {Detection}
     */
    get(index) {
        const ret = wasm.wasmdetections_get(this.__wbg_ptr, index);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return Detection.__wrap(ret[0]);
    }
    /**
     * Returns whether the collection is empty.
     * @returns {boolean}
     */
    isEmpty() {
        const ret = wasm.wasmdetections_isEmpty(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * Returns the number of detections.
     * @returns {number}
     */
    len() {
        const ret = wasm.wasmdetections_len(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * Returns a flat `[x, y, width, height, confidence, class_id, ...]` vector.
     * @returns {Float32Array}
     */
    toFlatArray() {
        const ret = wasm.wasmdetections_toFlatArray(this.__wbg_ptr);
        var v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
}
if (Symbol.dispose) Detections.prototype[Symbol.dispose] = Detections.prototype.free;

/**
 * Confidence and class filtering options.
 */
export class FilterOption {
    static __wrap(ptr) {
        const obj = Object.create(FilterOption.prototype);
        obj.__wbg_ptr = ptr;
        FilterOptionFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        FilterOptionFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_filteroption_free(ptr, 0);
    }
    /**
     * Returns the default prediction options.
     * @returns {FilterOption}
     */
    static defaultConfig() {
        const ret = wasm.filteroption_defaultConfig();
        return FilterOption.__wrap(ret);
    }
    /**
     * Creates prediction options.
     * @param {number} confidence_threshold
     */
    constructor(confidence_threshold) {
        const ret = wasm.filteroption_new(confidence_threshold);
        this.__wbg_ptr = ret;
        FilterOptionFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * Returns a copy restricted to the given class ids (empty keeps all).
     * @param {Uint32Array} classes
     * @returns {FilterOption}
     */
    withClasses(classes) {
        const ptr0 = passArray32ToWasm0(classes, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.filteroption_withClasses(this.__wbg_ptr, ptr0, len0);
        return FilterOption.__wrap(ret);
    }
    /**
     * Class ids to keep. Empty means all classes are allowed.
     * @returns {Uint32Array}
     */
    get class_filter() {
        const ret = wasm.__wbg_get_filteroption_class_filter(this.__wbg_ptr);
        var v1 = getArrayU32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * Minimum confidence score kept in decoded detection-like results. Defaults to 0.25.
     * @returns {number}
     */
    get confidence_threshold() {
        const ret = wasm.__wbg_get_filteroption_confidence_threshold(this.__wbg_ptr);
        return ret;
    }
    /**
     * Class ids to keep. Empty means all classes are allowed.
     * @param {Uint32Array} arg0
     */
    set class_filter(arg0) {
        const ptr0 = passArray32ToWasm0(arg0, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.__wbg_set_filteroption_class_filter(this.__wbg_ptr, ptr0, len0);
    }
    /**
     * Minimum confidence score kept in decoded detection-like results. Defaults to 0.25.
     * @param {number} arg0
     */
    set confidence_threshold(arg0) {
        wasm.__wbg_set_filteroption_confidence_threshold(this.__wbg_ptr, arg0);
    }
}
if (Symbol.dispose) FilterOption.prototype[Symbol.dispose] = FilterOption.prototype.free;

/**
 * Mask resolution options for segmentation tasks.
 */
export class MaskOption {
    static __wrap(ptr) {
        const obj = Object.create(MaskOption.prototype);
        obj.__wbg_ptr = ptr;
        MaskOptionFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        MaskOptionFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_maskoption_free(ptr, 0);
    }
    /**
     * Whether masks are returned at source-image resolution.
     * @returns {boolean}
     */
    get high_resolution() {
        const ret = wasm.__wbg_get_maskoption_high_resolution(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * Returns the default mask option.
     * @returns {MaskOption}
     */
    static defaultConfig() {
        const ret = wasm.maskoption_defaultConfig();
        return MaskOption.__wrap(ret);
    }
    /**
     * Creates a mask-resolution option (`high_resolution=true` returns masks at
     * source-image resolution).
     * @param {boolean} high_resolution
     */
    constructor(high_resolution) {
        const ret = wasm.maskoption_new(high_resolution);
        this.__wbg_ptr = ret;
        MaskOptionFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * Whether masks are returned at source-image resolution.
     * @param {boolean} arg0
     */
    set high_resolution(arg0) {
        wasm.__wbg_set_maskoption_high_resolution(this.__wbg_ptr, arg0);
    }
}
if (Symbol.dispose) MaskOption.prototype[Symbol.dispose] = MaskOption.prototype.free;

/**
 * Overlap metric used when merging detections across slices.
 * @enum {0 | 1}
 */
export const MatchMetric = Object.freeze({
    /**
     * Intersection over union.
     */
    Iou: 0, "0": "Iou",
    /**
     * Intersection over smaller box area.
     */
    Ios: 1, "1": "Ios",
});

/**
 * Strategy used to merge overlapping slice detections.
 * @enum {0 | 1}
 */
export const MergeStrategy = Object.freeze({
    /**
     * Non-maximum suppression keeps the highest-confidence detection.
     */
    Nms: 0, "0": "Nms",
    /**
     * Greedy non-maximum merging combines overlapping detections.
     */
    GreedyNmm: 1, "1": "GreedyNmm",
});

/**
 * One oriented bounding-box prediction returned by the WASM API.
 */
export class Obb {
    static __wrap(ptr) {
        const obj = Object.create(Obb.prototype);
        obj.__wbg_ptr = ptr;
        ObbFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        ObbFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_obb_free(ptr, 0);
    }
    /**
     * Returns the rotation angle in radians.
     * @returns {number}
     */
    get angle() {
        const ret = wasm.wasmobb_angle(this.__wbg_ptr);
        return ret;
    }
    /**
     * Returns the center x coordinate.
     * @returns {number}
     */
    get centerX() {
        const ret = wasm.wasmobb_centerX(this.__wbg_ptr);
        return ret;
    }
    /**
     * Returns the center y coordinate.
     * @returns {number}
     */
    get centerY() {
        const ret = wasm.wasmobb_centerY(this.__wbg_ptr);
        return ret;
    }
    /**
     * Returns the numeric class id.
     * @returns {number}
     */
    get classId() {
        const ret = wasm.wasmobb_classId(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * Returns the detection confidence.
     * @returns {number}
     */
    get confidence() {
        const ret = wasm.wasmobb_confidence(this.__wbg_ptr);
        return ret;
    }
    /**
     * Returns the box height.
     * @returns {number}
     */
    get height() {
        const ret = wasm.wasmobb_height(this.__wbg_ptr);
        return ret;
    }
    /**
     * Returns the box width.
     * @returns {number}
     */
    get width() {
        const ret = wasm.wasmobb_width(this.__wbg_ptr);
        return ret;
    }
}
if (Symbol.dispose) Obb.prototype[Symbol.dispose] = Obb.prototype.free;

/**
 * Loads SafeTensors/`.pt` bytes into an opaque OBB model.
 */
export class ObbModel {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        ObbModelFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_obbmodel_free(ptr, 0);
    }
    /**
     * Creates an OBB model from in-memory checkpoint bytes.
     * @param {Uint8Array} bytes
     * @param {Config} config
     */
    constructor(bytes, config) {
        const ptr0 = passArray8ToWasm0(bytes, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        _assertClass(config, Config);
        const ret = wasm.obbmodel_load(ptr0, len0, config.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        ObbModelFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * Runs oriented bounding-box detection on an RGB pixel buffer.
     * @param {Uint8Array} pixels
     * @param {number} width
     * @param {number} height
     * @param {FilterOption} filter
     * @returns {Obbs}
     */
    predict_rgb(pixels, width, height, filter) {
        const ptr0 = passArray8ToWasm0(pixels, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        _assertClass(filter, FilterOption);
        const ret = wasm.obbmodel_predict_rgb(this.__wbg_ptr, ptr0, len0, width, height, filter.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return Obbs.__wrap(ret[0]);
    }
    /**
     * Runs oriented bounding-box detection on an RGBA pixel buffer.
     * @param {Uint8Array} pixels
     * @param {number} width
     * @param {number} height
     * @param {FilterOption} filter
     * @returns {Obbs}
     */
    predict_rgba(pixels, width, height, filter) {
        const ptr0 = passArray8ToWasm0(pixels, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        _assertClass(filter, FilterOption);
        const ret = wasm.obbmodel_predict_rgba(this.__wbg_ptr, ptr0, len0, width, height, filter.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return Obbs.__wrap(ret[0]);
    }
}
if (Symbol.dispose) ObbModel.prototype[Symbol.dispose] = ObbModel.prototype.free;

/**
 * Indexed OBB collection returned by the WASM API.
 */
export class Obbs {
    static __wrap(ptr) {
        const obj = Object.create(Obbs.prototype);
        obj.__wbg_ptr = ptr;
        ObbsFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        ObbsFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_obbs_free(ptr, 0);
    }
    /**
     * Returns one oriented box by index.
     * @param {number} index
     * @returns {Obb}
     */
    get(index) {
        const ret = wasm.wasmobbs_get(this.__wbg_ptr, index);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return Obb.__wrap(ret[0]);
    }
    /**
     * Returns whether the collection is empty.
     * @returns {boolean}
     */
    isEmpty() {
        const ret = wasm.wasmobbs_isEmpty(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * Returns the number of oriented boxes.
     * @returns {number}
     */
    len() {
        const ret = wasm.wasmobbs_len(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * Returns a flat `[centerX, centerY, width, height, angle, confidence,
     * classId, ...]` vector.
     * @returns {Float32Array}
     */
    toFlatArray() {
        const ret = wasm.wasmobbs_toFlatArray(this.__wbg_ptr);
        var v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
}
if (Symbol.dispose) Obbs.prototype[Symbol.dispose] = Obbs.prototype.free;

/**
 * One pose/keypoint prediction returned by the WASM API.
 */
export class Pose {
    static __wrap(ptr) {
        const obj = Object.create(Pose.prototype);
        obj.__wbg_ptr = ptr;
        PoseFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        PoseFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_pose_free(ptr, 0);
    }
    /**
     * Returns the numeric class id.
     * @returns {number}
     */
    get classId() {
        const ret = wasm.wasmpose_classId(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * Returns the instance confidence.
     * @returns {number}
     */
    get confidence() {
        const ret = wasm.wasmpose_confidence(this.__wbg_ptr);
        return ret;
    }
    /**
     * Returns the box height.
     * @returns {number}
     */
    get height() {
        const ret = wasm.wasmpose_height(this.__wbg_ptr);
        return ret;
    }
    /**
     * Returns the number of keypoints.
     * @returns {number}
     */
    get keypointsCount() {
        const ret = wasm.wasmpose_keypointsCount(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * Returns a flat keypoint vector. Each keypoint contributes either
     * `[x, y, visibility]` (when the model predicts visibility) or `[x, y]`.
     * @returns {Float32Array}
     */
    toKeypointsArray() {
        const ret = wasm.wasmpose_toKeypointsArray(this.__wbg_ptr);
        var v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * Returns the box width.
     * @returns {number}
     */
    get width() {
        const ret = wasm.wasmpose_width(this.__wbg_ptr);
        return ret;
    }
    /**
     * Returns the box left coordinate.
     * @returns {number}
     */
    get x() {
        const ret = wasm.wasmpose_x(this.__wbg_ptr);
        return ret;
    }
    /**
     * Returns the box top coordinate.
     * @returns {number}
     */
    get y() {
        const ret = wasm.wasmpose_y(this.__wbg_ptr);
        return ret;
    }
}
if (Symbol.dispose) Pose.prototype[Symbol.dispose] = Pose.prototype.free;

/**
 * Loads SafeTensors/`.pt` bytes into an opaque pose model.
 */
export class PoseModel {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        PoseModelFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_posemodel_free(ptr, 0);
    }
    /**
     * Creates a pose model from in-memory checkpoint bytes.
     * @param {Uint8Array} bytes
     * @param {Config} config
     */
    constructor(bytes, config) {
        const ptr0 = passArray8ToWasm0(bytes, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        _assertClass(config, Config);
        const ret = wasm.posemodel_load(ptr0, len0, config.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        PoseModelFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * Runs pose/keypoint estimation on an RGB pixel buffer.
     * @param {Uint8Array} pixels
     * @param {number} width
     * @param {number} height
     * @param {FilterOption} filter
     * @returns {Poses}
     */
    predict_rgb(pixels, width, height, filter) {
        const ptr0 = passArray8ToWasm0(pixels, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        _assertClass(filter, FilterOption);
        const ret = wasm.posemodel_predict_rgb(this.__wbg_ptr, ptr0, len0, width, height, filter.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return Poses.__wrap(ret[0]);
    }
    /**
     * Runs pose/keypoint estimation on an RGBA pixel buffer (alpha discarded).
     * @param {Uint8Array} pixels
     * @param {number} width
     * @param {number} height
     * @param {FilterOption} filter
     * @returns {Poses}
     */
    predict_rgba(pixels, width, height, filter) {
        const ptr0 = passArray8ToWasm0(pixels, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        _assertClass(filter, FilterOption);
        const ret = wasm.posemodel_predict_rgba(this.__wbg_ptr, ptr0, len0, width, height, filter.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return Poses.__wrap(ret[0]);
    }
}
if (Symbol.dispose) PoseModel.prototype[Symbol.dispose] = PoseModel.prototype.free;

/**
 * Indexed pose collection returned by the WASM API.
 */
export class Poses {
    static __wrap(ptr) {
        const obj = Object.create(Poses.prototype);
        obj.__wbg_ptr = ptr;
        PosesFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        PosesFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_poses_free(ptr, 0);
    }
    /**
     * Returns one pose by index.
     * @param {number} index
     * @returns {Pose}
     */
    get(index) {
        const ret = wasm.wasmposes_get(this.__wbg_ptr, index);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return Pose.__wrap(ret[0]);
    }
    /**
     * Returns whether the collection is empty.
     * @returns {boolean}
     */
    isEmpty() {
        const ret = wasm.wasmposes_isEmpty(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * Returns the number of poses.
     * @returns {number}
     */
    len() {
        const ret = wasm.wasmposes_len(this.__wbg_ptr);
        return ret >>> 0;
    }
}
if (Symbol.dispose) Poses.prototype[Symbol.dispose] = Poses.prototype.free;

/**
 * Options controlling sliced inference and merge behavior.
 */
export class SahiOptions {
    static __wrap(ptr) {
        const obj = Object.create(SahiOptions.prototype);
        obj.__wbg_ptr = ptr;
        SahiOptionsFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        SahiOptionsFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_sahioptions_free(ptr, 0);
    }
    /**
     * Whether detections of different classes can be merged.
     * @returns {boolean}
     */
    get class_agnostic() {
        const ret = wasm.__wbg_get_sahioptions_class_agnostic(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * Whether to also run detection on the full image.
     * @returns {boolean}
     */
    get include_full_image() {
        const ret = wasm.__wbg_get_sahioptions_include_full_image(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * Metric used to decide whether two detections match.
     * @returns {MatchMetric}
     */
    get match_metric() {
        const ret = wasm.__wbg_get_sahioptions_match_metric(this.__wbg_ptr);
        return ret;
    }
    /**
     * Minimum match metric value required for merging.
     * @returns {number}
     */
    get match_threshold() {
        const ret = wasm.__wbg_get_sahioptions_match_threshold(this.__wbg_ptr);
        return ret;
    }
    /**
     * Merge strategy applied to detections from all slices.
     * @returns {MergeStrategy}
     */
    get merge_strategy() {
        const ret = wasm.__wbg_get_sahioptions_merge_strategy(this.__wbg_ptr);
        return ret;
    }
    /**
     * Vertical overlap ratio between adjacent slices.
     * @returns {number}
     */
    get overlap_height_ratio() {
        const ret = wasm.__wbg_get_sahioptions_overlap_height_ratio(this.__wbg_ptr);
        return ret;
    }
    /**
     * Horizontal overlap ratio between adjacent slices.
     * @returns {number}
     */
    get overlap_width_ratio() {
        const ret = wasm.__wbg_get_sahioptions_overlap_width_ratio(this.__wbg_ptr);
        return ret;
    }
    /**
     * Requested slice height in pixels.
     * @returns {number}
     */
    get slice_height() {
        const ret = wasm.__wbg_get_sahioptions_slice_height(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * Requested slice width in pixels.
     * @returns {number}
     */
    get slice_width() {
        const ret = wasm.__wbg_get_sahioptions_slice_width(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * Returns the default SAHI config.
     * @returns {SahiOptions}
     */
    static defaultConfig() {
        const ret = wasm.sahioptions_defaultConfig();
        return SahiOptions.__wrap(ret);
    }
    /**
     * Creates a SAHI sliced-inference config.
     * @param {number} slice_width
     * @param {number} slice_height
     * @param {number} overlap_width_ratio
     * @param {number} overlap_height_ratio
     * @param {boolean} include_full_image
     * @param {MergeStrategy} merge_strategy
     * @param {MatchMetric} match_metric
     * @param {number} match_threshold
     * @param {boolean} class_agnostic
     */
    constructor(slice_width, slice_height, overlap_width_ratio, overlap_height_ratio, include_full_image, merge_strategy, match_metric, match_threshold, class_agnostic) {
        const ret = wasm.sahioptions_new(slice_width, slice_height, overlap_width_ratio, overlap_height_ratio, include_full_image, merge_strategy, match_metric, match_threshold, class_agnostic);
        this.__wbg_ptr = ret;
        SahiOptionsFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * Whether detections of different classes can be merged.
     * @param {boolean} arg0
     */
    set class_agnostic(arg0) {
        wasm.__wbg_set_sahioptions_class_agnostic(this.__wbg_ptr, arg0);
    }
    /**
     * Whether to also run detection on the full image.
     * @param {boolean} arg0
     */
    set include_full_image(arg0) {
        wasm.__wbg_set_sahioptions_include_full_image(this.__wbg_ptr, arg0);
    }
    /**
     * Metric used to decide whether two detections match.
     * @param {MatchMetric} arg0
     */
    set match_metric(arg0) {
        wasm.__wbg_set_sahioptions_match_metric(this.__wbg_ptr, arg0);
    }
    /**
     * Minimum match metric value required for merging.
     * @param {number} arg0
     */
    set match_threshold(arg0) {
        wasm.__wbg_set_sahioptions_match_threshold(this.__wbg_ptr, arg0);
    }
    /**
     * Merge strategy applied to detections from all slices.
     * @param {MergeStrategy} arg0
     */
    set merge_strategy(arg0) {
        wasm.__wbg_set_sahioptions_merge_strategy(this.__wbg_ptr, arg0);
    }
    /**
     * Vertical overlap ratio between adjacent slices.
     * @param {number} arg0
     */
    set overlap_height_ratio(arg0) {
        wasm.__wbg_set_sahioptions_overlap_height_ratio(this.__wbg_ptr, arg0);
    }
    /**
     * Horizontal overlap ratio between adjacent slices.
     * @param {number} arg0
     */
    set overlap_width_ratio(arg0) {
        wasm.__wbg_set_sahioptions_overlap_width_ratio(this.__wbg_ptr, arg0);
    }
    /**
     * Requested slice height in pixels.
     * @param {number} arg0
     */
    set slice_height(arg0) {
        wasm.__wbg_set_sahioptions_slice_height(this.__wbg_ptr, arg0);
    }
    /**
     * Requested slice width in pixels.
     * @param {number} arg0
     */
    set slice_width(arg0) {
        wasm.__wbg_set_sahioptions_slice_width(this.__wbg_ptr, arg0);
    }
}
if (Symbol.dispose) SahiOptions.prototype[Symbol.dispose] = SahiOptions.prototype.free;

/**
 * YOLO26 model scale variant.
 * @enum {0 | 1 | 2 | 3 | 4}
 */
export const Scale = Object.freeze({
    /**
     * Nano model.
     */
    N: 0, "0": "N",
    /**
     * Small model.
     */
    S: 1, "1": "S",
    /**
     * Medium model.
     */
    M: 2, "2": "M",
    /**
     * Large model.
     */
    L: 3, "3": "L",
    /**
     * Extra-large model.
     */
    X: 4, "4": "X",
});

/**
 * One instance-segmentation prediction returned by the WASM API.
 */
export class Segment {
    static __wrap(ptr) {
        const obj = Object.create(Segment.prototype);
        obj.__wbg_ptr = ptr;
        SegmentFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        SegmentFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_segment_free(ptr, 0);
    }
    /**
     * Returns the numeric class id.
     * @returns {number}
     */
    get classId() {
        const ret = wasm.wasmsegment_classId(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * Returns the instance confidence.
     * @returns {number}
     */
    get confidence() {
        const ret = wasm.wasmsegment_confidence(this.__wbg_ptr);
        return ret;
    }
    /**
     * Returns the box height.
     * @returns {number}
     */
    get height() {
        const ret = wasm.wasmsegment_height(this.__wbg_ptr);
        return ret;
    }
    /**
     * Returns the mask height in pixels.
     * @returns {number}
     */
    get maskHeight() {
        const ret = wasm.wasmsegment_maskHeight(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * Returns the mask width in pixels.
     * @returns {number}
     */
    get maskWidth() {
        const ret = wasm.wasmsegment_maskWidth(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * Returns the binary mask as a `Uint8Array` (1 where the pixel belongs to
     * the instance, 0 otherwise), row-major `[height * width]`.
     * @returns {Uint8Array}
     */
    toMaskArray() {
        const ret = wasm.wasmsegment_toMaskArray(this.__wbg_ptr);
        var v1 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        return v1;
    }
    /**
     * Returns the box width.
     * @returns {number}
     */
    get width() {
        const ret = wasm.wasmsegment_width(this.__wbg_ptr);
        return ret;
    }
    /**
     * Returns the box left coordinate.
     * @returns {number}
     */
    get x() {
        const ret = wasm.wasmsegment_x(this.__wbg_ptr);
        return ret;
    }
    /**
     * Returns the box top coordinate.
     * @returns {number}
     */
    get y() {
        const ret = wasm.wasmsegment_y(this.__wbg_ptr);
        return ret;
    }
}
if (Symbol.dispose) Segment.prototype[Symbol.dispose] = Segment.prototype.free;

/**
 * Loads SafeTensors/`.pt` bytes into an opaque segmentation model.
 */
export class SegmentModel {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        SegmentModelFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_segmentmodel_free(ptr, 0);
    }
    /**
     * Creates a segmentation model from in-memory checkpoint bytes.
     * @param {Uint8Array} bytes
     * @param {Config} config
     */
    constructor(bytes, config) {
        const ptr0 = passArray8ToWasm0(bytes, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        _assertClass(config, Config);
        const ret = wasm.segmentmodel_load(ptr0, len0, config.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        SegmentModelFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * Runs instance segmentation on an RGB pixel buffer.
     * @param {Uint8Array} pixels
     * @param {number} width
     * @param {number} height
     * @param {FilterOption} filter
     * @param {MaskOption} mask
     * @returns {Segments}
     */
    predict_rgb(pixels, width, height, filter, mask) {
        const ptr0 = passArray8ToWasm0(pixels, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        _assertClass(filter, FilterOption);
        _assertClass(mask, MaskOption);
        const ret = wasm.segmentmodel_predict_rgb(this.__wbg_ptr, ptr0, len0, width, height, filter.__wbg_ptr, mask.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return Segments.__wrap(ret[0]);
    }
    /**
     * Runs instance segmentation on an RGBA pixel buffer (alpha discarded).
     * @param {Uint8Array} pixels
     * @param {number} width
     * @param {number} height
     * @param {FilterOption} filter
     * @param {MaskOption} mask
     * @returns {Segments}
     */
    predict_rgba(pixels, width, height, filter, mask) {
        const ptr0 = passArray8ToWasm0(pixels, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        _assertClass(filter, FilterOption);
        _assertClass(mask, MaskOption);
        const ret = wasm.segmentmodel_predict_rgba(this.__wbg_ptr, ptr0, len0, width, height, filter.__wbg_ptr, mask.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return Segments.__wrap(ret[0]);
    }
}
if (Symbol.dispose) SegmentModel.prototype[Symbol.dispose] = SegmentModel.prototype.free;

/**
 * Indexed segmentation collection returned by the WASM API.
 */
export class Segments {
    static __wrap(ptr) {
        const obj = Object.create(Segments.prototype);
        obj.__wbg_ptr = ptr;
        SegmentsFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        SegmentsFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_segments_free(ptr, 0);
    }
    /**
     * Returns one segment by index.
     * @param {number} index
     * @returns {Segment}
     */
    get(index) {
        const ret = wasm.wasmsegments_get(this.__wbg_ptr, index);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return Segment.__wrap(ret[0]);
    }
    /**
     * Returns whether the collection is empty.
     * @returns {boolean}
     */
    isEmpty() {
        const ret = wasm.wasmsegments_isEmpty(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * Returns the number of segments.
     * @returns {number}
     */
    len() {
        const ret = wasm.wasmsegments_len(this.__wbg_ptr);
        return ret >>> 0;
    }
}
if (Symbol.dispose) Segments.prototype[Symbol.dispose] = Segments.prototype.free;

/**
 * Semantic-segmentation argmax map returned by the WASM API.
 */
export class SemanticMap {
    static __wrap(ptr) {
        const obj = Object.create(SemanticMap.prototype);
        obj.__wbg_ptr = ptr;
        SemanticMapFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        SemanticMapFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_semanticmap_free(ptr, 0);
    }
    /**
     * Returns the number of classes the model discriminates.
     * @returns {number}
     */
    get classCount() {
        const ret = wasm.wasmsemanticmap_classCount(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * Returns the argmax class id at a single pixel.
     * @param {number} x
     * @param {number} y
     * @returns {number}
     */
    class_at(x, y) {
        const ret = wasm.wasmsemanticmap_class_at(this.__wbg_ptr, x, y);
        return ret >>> 0;
    }
    /**
     * Returns the map height in pixels.
     * @returns {number}
     */
    get height() {
        const ret = wasm.wasmsemanticmap_height(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * Returns the full argmax class map as `Uint32Array`, row-major
     * `[height * width]` class ids.
     * @returns {Uint32Array}
     */
    toClassArray() {
        const ret = wasm.wasmsemanticmap_toClassArray(this.__wbg_ptr);
        var v1 = getArrayU32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * Returns the map width in pixels.
     * @returns {number}
     */
    get width() {
        const ret = wasm.wasmsemanticmap_width(this.__wbg_ptr);
        return ret >>> 0;
    }
}
if (Symbol.dispose) SemanticMap.prototype[Symbol.dispose] = SemanticMap.prototype.free;

/**
 * Loads SafeTensors/`.pt` bytes into an opaque semantic model.
 */
export class SemanticModel {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        SemanticModelFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_semanticmodel_free(ptr, 0);
    }
    /**
     * Creates a semantic model from in-memory checkpoint bytes.
     * @param {Uint8Array} bytes
     * @param {Config} config
     */
    constructor(bytes, config) {
        const ptr0 = passArray8ToWasm0(bytes, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        _assertClass(config, Config);
        const ret = wasm.semanticmodel_load(ptr0, len0, config.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        SemanticModelFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * Runs semantic segmentation on an RGB pixel buffer.
     * @param {Uint8Array} pixels
     * @param {number} width
     * @param {number} height
     * @param {MaskOption} mask
     * @returns {SemanticMap}
     */
    predict_rgb(pixels, width, height, mask) {
        const ptr0 = passArray8ToWasm0(pixels, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        _assertClass(mask, MaskOption);
        const ret = wasm.semanticmodel_predict_rgb(this.__wbg_ptr, ptr0, len0, width, height, mask.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return SemanticMap.__wrap(ret[0]);
    }
    /**
     * Runs semantic segmentation on an RGBA pixel buffer (alpha discarded).
     * @param {Uint8Array} pixels
     * @param {number} width
     * @param {number} height
     * @param {MaskOption} mask
     * @returns {SemanticMap}
     */
    predict_rgba(pixels, width, height, mask) {
        const ptr0 = passArray8ToWasm0(pixels, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        _assertClass(mask, MaskOption);
        const ret = wasm.semanticmodel_predict_rgba(this.__wbg_ptr, ptr0, len0, width, height, mask.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return SemanticMap.__wrap(ret[0]);
    }
}
if (Symbol.dispose) SemanticModel.prototype[Symbol.dispose] = SemanticModel.prototype.free;

/**
 * Loads SafeTensors/`.pt` bytes into an opaque YOLOE prompt-free model.
 */
export class YoloePromptFreeModel {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        YoloePromptFreeModelFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_yoloepromptfreemodel_free(ptr, 0);
    }
    /**
     * Creates a YOLOE prompt-free model from in-memory checkpoint bytes.
     * @param {Uint8Array} bytes
     * @param {Config} config
     */
    constructor(bytes, config) {
        const ptr0 = passArray8ToWasm0(bytes, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        _assertClass(config, Config);
        const ret = wasm.yoloepromptfreemodel_load(ptr0, len0, config.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        YoloePromptFreeModelFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * Runs prompt-free LRPC segmentation on an RGB pixel buffer, using the
     * built-in 4585-entry vocabulary as the class set.
     * @param {Uint8Array} pixels
     * @param {number} width
     * @param {number} height
     * @param {FilterOption} filter
     * @param {MaskOption} mask
     * @returns {Segments}
     */
    predict_prompt_free_rgb(pixels, width, height, filter, mask) {
        const ptr0 = passArray8ToWasm0(pixels, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        _assertClass(filter, FilterOption);
        _assertClass(mask, MaskOption);
        const ret = wasm.yoloepromptfreemodel_predict_prompt_free_rgb(this.__wbg_ptr, ptr0, len0, width, height, filter.__wbg_ptr, mask.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return Segments.__wrap(ret[0]);
    }
    /**
     * Runs prompt-free LRPC segmentation on an RGBA pixel buffer.
     * @param {Uint8Array} pixels
     * @param {number} width
     * @param {number} height
     * @param {FilterOption} filter
     * @param {MaskOption} mask
     * @returns {Segments}
     */
    predict_prompt_free_rgba(pixels, width, height, filter, mask) {
        const ptr0 = passArray8ToWasm0(pixels, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        _assertClass(filter, FilterOption);
        _assertClass(mask, MaskOption);
        const ret = wasm.yoloepromptfreemodel_predict_prompt_free_rgba(this.__wbg_ptr, ptr0, len0, width, height, filter.__wbg_ptr, mask.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return Segments.__wrap(ret[0]);
    }
    /**
     * Returns the display name of a prompt-free class id, or `null` if out of
     * range. Class ids index the built-in 4585-entry `LRPC_VOCAB`.
     * @param {number} class_id
     * @returns {string | undefined}
     */
    static vocabName(class_id) {
        const ret = wasm.yoloepromptfreemodel_vocabName(class_id);
        let v1;
        if (ret[0] !== 0) {
            v1 = getStringFromWasm0(ret[0], ret[1]).slice();
            wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        }
        return v1;
    }
    /**
     * Returns the number of classes in the built-in LRPC vocabulary.
     * @returns {number}
     */
    static vocabSize() {
        const ret = wasm.yoloepromptfreemodel_vocabSize();
        return ret >>> 0;
    }
}
if (Symbol.dispose) YoloePromptFreeModel.prototype[Symbol.dispose] = YoloePromptFreeModel.prototype.free;

/**
 * Loads SafeTensors/`.pt` bytes into an opaque YOLOE visual-prompt model.
 */
export class YoloeVisualModel {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        YoloeVisualModelFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_yoloevisualmodel_free(ptr, 0);
    }
    /**
     * Encodes box prompts on a reference image into a reusable session (RGB).
     * After this, call `predict_cross_image_*` on any target image.
     * @param {Uint8Array} ref_pixels
     * @param {number} ref_w
     * @param {number} ref_h
     * @param {Float32Array} box_prompts
     * @returns {number}
     */
    encode_ref_image_boxes_rgb(ref_pixels, ref_w, ref_h, box_prompts) {
        const ptr0 = passArray8ToWasm0(ref_pixels, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ptr1 = passArrayF32ToWasm0(box_prompts, wasm.__wbindgen_malloc);
        const len1 = WASM_VECTOR_LEN;
        const ret = wasm.yoloevisualmodel_encode_ref_image_boxes_rgb(this.__wbg_ptr, ptr0, len0, ref_w, ref_h, ptr1, len1);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return ret[0] >>> 0;
    }
    /**
     * Encodes box prompts on a reference image (RGBA, alpha discarded).
     * @param {Uint8Array} ref_pixels
     * @param {number} ref_w
     * @param {number} ref_h
     * @param {Float32Array} box_prompts
     * @returns {number}
     */
    encode_ref_image_boxes_rgba(ref_pixels, ref_w, ref_h, box_prompts) {
        const ptr0 = passArray8ToWasm0(ref_pixels, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ptr1 = passArrayF32ToWasm0(box_prompts, wasm.__wbindgen_malloc);
        const len1 = WASM_VECTOR_LEN;
        const ret = wasm.yoloevisualmodel_encode_ref_image_boxes_rgba(this.__wbg_ptr, ptr0, len0, ref_w, ref_h, ptr1, len1);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return ret[0] >>> 0;
    }
    /**
     * Encodes mask prompts on a reference image into a reusable session (RGB).
     * @param {Uint8Array} ref_pixels
     * @param {number} ref_w
     * @param {number} ref_h
     * @param {Uint8Array} mask_data
     * @param {number} mask_w
     * @param {number} mask_h
     * @param {number} n_prompts
     * @returns {number}
     */
    encode_ref_image_masks_rgb(ref_pixels, ref_w, ref_h, mask_data, mask_w, mask_h, n_prompts) {
        const ptr0 = passArray8ToWasm0(ref_pixels, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ptr1 = passArray8ToWasm0(mask_data, wasm.__wbindgen_malloc);
        const len1 = WASM_VECTOR_LEN;
        const ret = wasm.yoloevisualmodel_encode_ref_image_masks_rgb(this.__wbg_ptr, ptr0, len0, ref_w, ref_h, ptr1, len1, mask_w, mask_h, n_prompts);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return ret[0] >>> 0;
    }
    /**
     * Encodes mask prompts on a reference image (RGBA, alpha discarded).
     * @param {Uint8Array} ref_pixels
     * @param {number} ref_w
     * @param {number} ref_h
     * @param {Uint8Array} mask_data
     * @param {number} mask_w
     * @param {number} mask_h
     * @param {number} n_prompts
     * @returns {number}
     */
    encode_ref_image_masks_rgba(ref_pixels, ref_w, ref_h, mask_data, mask_w, mask_h, n_prompts) {
        const ptr0 = passArray8ToWasm0(ref_pixels, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ptr1 = passArray8ToWasm0(mask_data, wasm.__wbindgen_malloc);
        const len1 = WASM_VECTOR_LEN;
        const ret = wasm.yoloevisualmodel_encode_ref_image_masks_rgba(this.__wbg_ptr, ptr0, len0, ref_w, ref_h, ptr1, len1, mask_w, mask_h, n_prompts);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return ret[0] >>> 0;
    }
    /**
     * Creates a YOLOE visual model from in-memory checkpoint bytes.
     * @param {Uint8Array} bytes
     * @param {Config} config
     */
    constructor(bytes, config) {
        const ptr0 = passArray8ToWasm0(bytes, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        _assertClass(config, Config);
        const ret = wasm.yoloevisualmodel_load(ptr0, len0, config.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        YoloeVisualModelFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * Cross-image prediction on a target image using the encoded session
     * from a prior `encode_ref_image_*` call (RGB).
     * @param {Uint8Array} target_pixels
     * @param {number} target_w
     * @param {number} target_h
     * @param {FilterOption} filter
     * @param {MaskOption} mask
     * @returns {Segments}
     */
    predict_cross_image_rgb(target_pixels, target_w, target_h, filter, mask) {
        const ptr0 = passArray8ToWasm0(target_pixels, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        _assertClass(filter, FilterOption);
        _assertClass(mask, MaskOption);
        const ret = wasm.yoloevisualmodel_predict_cross_image_rgb(this.__wbg_ptr, ptr0, len0, target_w, target_h, filter.__wbg_ptr, mask.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return Segments.__wrap(ret[0]);
    }
    /**
     * Cross-image prediction (RGBA, alpha discarded).
     * @param {Uint8Array} target_pixels
     * @param {number} target_w
     * @param {number} target_h
     * @param {FilterOption} filter
     * @param {MaskOption} mask
     * @returns {Segments}
     */
    predict_cross_image_rgba(target_pixels, target_w, target_h, filter, mask) {
        const ptr0 = passArray8ToWasm0(target_pixels, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        _assertClass(filter, FilterOption);
        _assertClass(mask, MaskOption);
        const ret = wasm.yoloevisualmodel_predict_cross_image_rgba(this.__wbg_ptr, ptr0, len0, target_w, target_h, filter.__wbg_ptr, mask.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return Segments.__wrap(ret[0]);
    }
    /**
     * Intra-image box-prompt segmentation (RGB).
     * @param {Uint8Array} pixels
     * @param {number} width
     * @param {number} height
     * @param {Float32Array} box_prompts
     * @param {FilterOption} filter
     * @param {MaskOption} mask
     * @returns {Segments}
     */
    predict_visual_boxes_rgb(pixels, width, height, box_prompts, filter, mask) {
        const ptr0 = passArray8ToWasm0(pixels, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ptr1 = passArrayF32ToWasm0(box_prompts, wasm.__wbindgen_malloc);
        const len1 = WASM_VECTOR_LEN;
        _assertClass(filter, FilterOption);
        _assertClass(mask, MaskOption);
        const ret = wasm.yoloevisualmodel_predict_visual_boxes_rgb(this.__wbg_ptr, ptr0, len0, width, height, ptr1, len1, filter.__wbg_ptr, mask.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return Segments.__wrap(ret[0]);
    }
    /**
     * Intra-image box-prompt segmentation (RGBA, alpha discarded).
     * @param {Uint8Array} pixels
     * @param {number} width
     * @param {number} height
     * @param {Float32Array} box_prompts
     * @param {FilterOption} filter
     * @param {MaskOption} mask
     * @returns {Segments}
     */
    predict_visual_boxes_rgba(pixels, width, height, box_prompts, filter, mask) {
        const ptr0 = passArray8ToWasm0(pixels, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ptr1 = passArrayF32ToWasm0(box_prompts, wasm.__wbindgen_malloc);
        const len1 = WASM_VECTOR_LEN;
        _assertClass(filter, FilterOption);
        _assertClass(mask, MaskOption);
        const ret = wasm.yoloevisualmodel_predict_visual_boxes_rgba(this.__wbg_ptr, ptr0, len0, width, height, ptr1, len1, filter.__wbg_ptr, mask.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return Segments.__wrap(ret[0]);
    }
    /**
     * Intra-image mask-prompt segmentation (RGB).
     * @param {Uint8Array} pixels
     * @param {number} width
     * @param {number} height
     * @param {Uint8Array} mask_data
     * @param {number} mask_w
     * @param {number} mask_h
     * @param {number} n_prompts
     * @param {FilterOption} filter
     * @param {MaskOption} mask
     * @returns {Segments}
     */
    predict_visual_masks_rgb(pixels, width, height, mask_data, mask_w, mask_h, n_prompts, filter, mask) {
        const ptr0 = passArray8ToWasm0(pixels, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ptr1 = passArray8ToWasm0(mask_data, wasm.__wbindgen_malloc);
        const len1 = WASM_VECTOR_LEN;
        _assertClass(filter, FilterOption);
        _assertClass(mask, MaskOption);
        const ret = wasm.yoloevisualmodel_predict_visual_masks_rgb(this.__wbg_ptr, ptr0, len0, width, height, ptr1, len1, mask_w, mask_h, n_prompts, filter.__wbg_ptr, mask.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return Segments.__wrap(ret[0]);
    }
    /**
     * Intra-image mask-prompt segmentation (RGBA, alpha discarded).
     * @param {Uint8Array} pixels
     * @param {number} width
     * @param {number} height
     * @param {Uint8Array} mask_data
     * @param {number} mask_w
     * @param {number} mask_h
     * @param {number} n_prompts
     * @param {FilterOption} filter
     * @param {MaskOption} mask
     * @returns {Segments}
     */
    predict_visual_masks_rgba(pixels, width, height, mask_data, mask_w, mask_h, n_prompts, filter, mask) {
        const ptr0 = passArray8ToWasm0(pixels, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ptr1 = passArray8ToWasm0(mask_data, wasm.__wbindgen_malloc);
        const len1 = WASM_VECTOR_LEN;
        _assertClass(filter, FilterOption);
        _assertClass(mask, MaskOption);
        const ret = wasm.yoloevisualmodel_predict_visual_masks_rgba(this.__wbg_ptr, ptr0, len0, width, height, ptr1, len1, mask_w, mask_h, n_prompts, filter.__wbg_ptr, mask.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return Segments.__wrap(ret[0]);
    }
}
if (Symbol.dispose) YoloeVisualModel.prototype[Symbol.dispose] = YoloeVisualModel.prototype.free;

/**
 * Returns the class names for a checkpoint byte buffer + task.
 *
 * Resolution order (checkpoint-embedded names win, so custom-dataset
 * checkpoints keep their real classes):
 * 1. `.pt` checkpoint `names` — unless they are ImageNet WordNet IDs
 *    (`n03769881`), which are not useful to display. Detecting WordNet IDs
 *    lets custom classify checkpoints (real class names) still win.
 * 2. Built-in dataset vocabulary matching the task (`default_labels` /
 *    `yoloe-pf`), used when there are no usable `.pt` names, or when those
 *    names were WordNet IDs. The built-in vocab is always preferred for
 *    `yoloe-pf` (its fixed `LRPC_VOCAB`).
 * 3. Empty `Vec<String>` if neither is available.
 *
 * Returns a flat `[name0, name1, ...]` array; index into it by `class_id`.
 * For YOLOE prompt-free this returns the 4585-entry `LRPC_VOCAB`; for
 * YOLOE visual it returns empty (classes are caller-defined).
 * @param {Uint8Array} bytes
 * @param {string} task
 * @returns {string[]}
 */
export function classNames(bytes, task) {
    const ptr0 = passArray8ToWasm0(bytes, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passStringToWasm0(task, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len1 = WASM_VECTOR_LEN;
    const ret = wasm.classNames(ptr0, len0, ptr1, len1);
    if (ret[3]) {
        throw takeFromExternrefTable0(ret[2]);
    }
    var v3 = getArrayJsValueFromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v3;
}

/**
 * Installs panic reporting hooks for browser console diagnostics.
 */
export function start() {
    wasm.start();
}
function __wbg_get_imports() {
    const import0 = {
        __proto__: null,
        __wbg___wbindgen_throw_9c31b086c2b26051: function(arg0, arg1) {
            throw new Error(getStringFromWasm0(arg0, arg1));
        },
        __wbg_error_a6fa202b58aa1cd3: function(arg0, arg1) {
            let deferred0_0;
            let deferred0_1;
            try {
                deferred0_0 = arg0;
                deferred0_1 = arg1;
                console.error(getStringFromWasm0(arg0, arg1));
            } finally {
                wasm.__wbindgen_free(deferred0_0, deferred0_1, 1);
            }
        },
        __wbg_new_227d7c05414eb861: function() {
            const ret = new Error();
            return ret;
        },
        __wbg_stack_3b0d974bbf31e44f: function(arg0, arg1) {
            const ret = arg1.stack;
            const ptr1 = passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32(arg0 + 4 * 1, len1, true);
            getDataViewMemory0().setInt32(arg0 + 4 * 0, ptr1, true);
        },
        __wbindgen_cast_0000000000000001: function(arg0, arg1) {
            // Cast intrinsic for `Ref(String) -> Externref`.
            const ret = getStringFromWasm0(arg0, arg1);
            return ret;
        },
        __wbindgen_init_externref_table: function() {
            const table = wasm.__wbindgen_externrefs;
            const offset = table.grow(4);
            table.set(0, undefined);
            table.set(offset + 0, undefined);
            table.set(offset + 1, null);
            table.set(offset + 2, true);
            table.set(offset + 3, false);
        },
    };
    return {
        __proto__: null,
        "./yolo26_bg.js": import0,
    };
}

const FilterOptionFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_filteroption_free(ptr, 1));
const MaskOptionFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_maskoption_free(ptr, 1));
const SahiOptionsFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_sahioptions_free(ptr, 1));
const ClassificationFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_classification_free(ptr, 1));
const ClassificationsFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_classifications_free(ptr, 1));
const ClassifyModelFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_classifymodel_free(ptr, 1));
const ConfigFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_config_free(ptr, 1));
const DetectModelFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_detectmodel_free(ptr, 1));
const DetectionFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_detection_free(ptr, 1));
const DetectionsFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_detections_free(ptr, 1));
const ObbFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_obb_free(ptr, 1));
const ObbModelFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_obbmodel_free(ptr, 1));
const ObbsFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_obbs_free(ptr, 1));
const PoseFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_pose_free(ptr, 1));
const PoseModelFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_posemodel_free(ptr, 1));
const PosesFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_poses_free(ptr, 1));
const SegmentFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_segment_free(ptr, 1));
const SegmentModelFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_segmentmodel_free(ptr, 1));
const SegmentsFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_segments_free(ptr, 1));
const SemanticMapFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_semanticmap_free(ptr, 1));
const SemanticModelFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_semanticmodel_free(ptr, 1));
const YoloePromptFreeModelFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_yoloepromptfreemodel_free(ptr, 1));
const YoloeVisualModelFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_yoloevisualmodel_free(ptr, 1));

function _assertClass(instance, klass) {
    if (!(instance instanceof klass)) {
        throw new Error(`expected instance of ${klass.name}`);
    }
}

function getArrayF32FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getFloat32ArrayMemory0().subarray(ptr / 4, ptr / 4 + len);
}

function getArrayJsValueFromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    const mem = getDataViewMemory0();
    const result = [];
    for (let i = ptr; i < ptr + 4 * len; i += 4) {
        result.push(wasm.__wbindgen_externrefs.get(mem.getUint32(i, true)));
    }
    wasm.__externref_drop_slice(ptr, len);
    return result;
}

function getArrayU32FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getUint32ArrayMemory0().subarray(ptr / 4, ptr / 4 + len);
}

function getArrayU8FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getUint8ArrayMemory0().subarray(ptr / 1, ptr / 1 + len);
}

let cachedDataViewMemory0 = null;
function getDataViewMemory0() {
    if (cachedDataViewMemory0 === null || cachedDataViewMemory0.buffer.detached === true || (cachedDataViewMemory0.buffer.detached === undefined && cachedDataViewMemory0.buffer !== wasm.memory.buffer)) {
        cachedDataViewMemory0 = new DataView(wasm.memory.buffer);
    }
    return cachedDataViewMemory0;
}

let cachedFloat32ArrayMemory0 = null;
function getFloat32ArrayMemory0() {
    if (cachedFloat32ArrayMemory0 === null || cachedFloat32ArrayMemory0.byteLength === 0) {
        cachedFloat32ArrayMemory0 = new Float32Array(wasm.memory.buffer);
    }
    return cachedFloat32ArrayMemory0;
}

function getStringFromWasm0(ptr, len) {
    return decodeText(ptr >>> 0, len);
}

let cachedUint32ArrayMemory0 = null;
function getUint32ArrayMemory0() {
    if (cachedUint32ArrayMemory0 === null || cachedUint32ArrayMemory0.byteLength === 0) {
        cachedUint32ArrayMemory0 = new Uint32Array(wasm.memory.buffer);
    }
    return cachedUint32ArrayMemory0;
}

let cachedUint8ArrayMemory0 = null;
function getUint8ArrayMemory0() {
    if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) {
        cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
    }
    return cachedUint8ArrayMemory0;
}

function passArray32ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 4, 4) >>> 0;
    getUint32ArrayMemory0().set(arg, ptr / 4);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}

function passArray8ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 1, 1) >>> 0;
    getUint8ArrayMemory0().set(arg, ptr / 1);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}

function passArrayF32ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 4, 4) >>> 0;
    getFloat32ArrayMemory0().set(arg, ptr / 4);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}

function passStringToWasm0(arg, malloc, realloc) {
    if (realloc === undefined) {
        const buf = cachedTextEncoder.encode(arg);
        const ptr = malloc(buf.length, 1) >>> 0;
        getUint8ArrayMemory0().subarray(ptr, ptr + buf.length).set(buf);
        WASM_VECTOR_LEN = buf.length;
        return ptr;
    }

    let len = arg.length;
    let ptr = malloc(len, 1) >>> 0;

    const mem = getUint8ArrayMemory0();

    let offset = 0;

    for (; offset < len; offset++) {
        const code = arg.charCodeAt(offset);
        if (code > 0x7F) break;
        mem[ptr + offset] = code;
    }
    if (offset !== len) {
        if (offset !== 0) {
            arg = arg.slice(offset);
        }
        ptr = realloc(ptr, len, len = offset + arg.length * 3, 1) >>> 0;
        const view = getUint8ArrayMemory0().subarray(ptr + offset, ptr + len);
        const ret = cachedTextEncoder.encodeInto(arg, view);

        offset += ret.written;
        ptr = realloc(ptr, len, offset, 1) >>> 0;
    }

    WASM_VECTOR_LEN = offset;
    return ptr;
}

function takeFromExternrefTable0(idx) {
    const value = wasm.__wbindgen_externrefs.get(idx);
    wasm.__externref_table_dealloc(idx);
    return value;
}

let cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true, fatal: true });
cachedTextDecoder.decode();
const MAX_SAFARI_DECODE_BYTES = 2146435072;
let numBytesDecoded = 0;
function decodeText(ptr, len) {
    numBytesDecoded += len;
    if (numBytesDecoded >= MAX_SAFARI_DECODE_BYTES) {
        cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true, fatal: true });
        cachedTextDecoder.decode();
        numBytesDecoded = len;
    }
    return cachedTextDecoder.decode(getUint8ArrayMemory0().subarray(ptr, ptr + len));
}

const cachedTextEncoder = new TextEncoder();

if (!('encodeInto' in cachedTextEncoder)) {
    cachedTextEncoder.encodeInto = function (arg, view) {
        const buf = cachedTextEncoder.encode(arg);
        view.set(buf);
        return {
            read: arg.length,
            written: buf.length
        };
    };
}

let WASM_VECTOR_LEN = 0;

let wasmModule, wasmInstance, wasm;
function __wbg_finalize_init(instance, module) {
    wasmInstance = instance;
    wasm = instance.exports;
    wasmModule = module;
    cachedDataViewMemory0 = null;
    cachedFloat32ArrayMemory0 = null;
    cachedUint32ArrayMemory0 = null;
    cachedUint8ArrayMemory0 = null;
    wasm.__wbindgen_start();
    return wasm;
}

async function __wbg_load(module, imports) {
    if (typeof Response === 'function' && module instanceof Response) {
        if (typeof WebAssembly.instantiateStreaming === 'function') {
            try {
                return await WebAssembly.instantiateStreaming(module, imports);
            } catch (e) {
                const validResponse = module.ok && expectedResponseType(module.type);

                if (validResponse && module.headers.get('Content-Type') !== 'application/wasm') {
                    console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n", e);

                } else { throw e; }
            }
        }

        const bytes = await module.arrayBuffer();
        return await WebAssembly.instantiate(bytes, imports);
    } else {
        const instance = await WebAssembly.instantiate(module, imports);

        if (instance instanceof WebAssembly.Instance) {
            return { instance, module };
        } else {
            return instance;
        }
    }

    function expectedResponseType(type) {
        switch (type) {
            case 'basic': case 'cors': case 'default': return true;
        }
        return false;
    }
}

function initSync(module) {
    if (wasm !== undefined) return wasm;


    if (module !== undefined) {
        if (Object.getPrototypeOf(module) === Object.prototype) {
            ({module} = module)
        } else {
            console.warn('using deprecated parameters for `initSync()`; pass a single object instead')
        }
    }

    const imports = __wbg_get_imports();
    if (!(module instanceof WebAssembly.Module)) {
        module = new WebAssembly.Module(module);
    }
    const instance = new WebAssembly.Instance(module, imports);
    return __wbg_finalize_init(instance, module);
}

async function __wbg_init(module_or_path) {
    if (wasm !== undefined) return wasm;


    if (module_or_path !== undefined) {
        if (Object.getPrototypeOf(module_or_path) === Object.prototype) {
            ({module_or_path} = module_or_path)
        } else {
            console.warn('using deprecated parameters for the initialization function; pass a single object instead')
        }
    }

    if (module_or_path === undefined) {
        module_or_path = new URL('yolo26_bg.wasm', import.meta.url);
    }
    const imports = __wbg_get_imports();

    if (typeof module_or_path === 'string' || (typeof Request === 'function' && module_or_path instanceof Request) || (typeof URL === 'function' && module_or_path instanceof URL)) {
        module_or_path = fetch(module_or_path);
    }

    const { instance, module } = await __wbg_load(await module_or_path, imports);

    return __wbg_finalize_init(instance, module);
}

export { initSync, __wbg_init as default };

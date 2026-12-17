/**
 * A picture on the graphics chip. Frames of a film keep the form in which they come out of the
 * decoder: brightness in full size and two colours in half size. That is a quarter of the memory
 * of finished colours, and the shader mixes them while drawing.
 */
export interface Picture {
  /** Changes with everything that is written into the picture. */
  id: number;
  width: number;
  height: number;
  /** One texture with finished colours, or brightness and the two colours. */
  planes: readonly WebGLTexture[];
}

export class Textures {
  private readonly buffers: Uint8Array<ArrayBuffer>[] = [];
  private written = 0;

  constructor(private readonly gl: WebGL2RenderingContext) {}

  plane(width: number, height: number, format: number): WebGLTexture {
    const { gl } = this;
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, format, width, height);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
    return texture;
  }

  /** A coarse map of movements, two signed values per field. */
  map(width: number, height: number): WebGLTexture {
    const { gl } = this;
    const texture = this.plane(width, height, gl.RG8_SNORM);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  }

  fillMap(map: WebGLTexture, width: number, height: number, values: Int8Array<ArrayBuffer>) {
    const { gl } = this;
    gl.bindTexture(gl.TEXTURE_2D, map);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, width, height, gl.RG, gl.BYTE, values);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  }

  free(picture: Picture) {
    for (const plane of picture.planes) this.gl.deleteTexture(plane);
  }

  /** Brings a decoded frame to the graphics chip and closes it. `old` is written over if it fits. */
  async frame(frame: VideoFrame, old: Picture | null): Promise<Picture> {
    const { gl } = this;
    const { width, height } = frame.visibleRect ?? {
      width: frame.codedWidth,
      height: frame.codedHeight,
    };
    const fits = old && old.width === width && old.height === height;
    if (old && !fits) this.free(old);
    if (frame.format !== "I420") {
      // A frame that lies on the graphics chip already is copied there as it is.
      const picture = fits && old.planes.length === 1 ? old : null;
      if (old && fits && !picture) this.free(old);
      const texture = picture?.planes[0] ?? this.plane(width, height, gl.RGBA8);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, frame);
      frame.close();
      return { id: (this.written += 1), width, height, planes: [texture] };
    }
    const [w, h] = [width >> 1, height >> 1];
    const size = width * height + 2 * w * h;
    let buffer = this.buffers.pop();
    if (!buffer || buffer.length < size) buffer = new Uint8Array(size);
    const layout = [
      { offset: 0, stride: width },
      { offset: width * height, stride: w },
      { offset: width * height + w * h, stride: w },
    ];
    try {
      await frame.copyTo(buffer, { layout });
    } finally {
      frame.close();
    }
    const picture: Picture =
      fits && old.planes.length === 3
        ? old
        : {
            id: 0,
            width,
            height,
            planes: [
              this.plane(width, height, gl.R8),
              this.plane(w, h, gl.R8),
              this.plane(w, h, gl.R8),
            ],
          };
    picture.id = this.written += 1;
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    picture.planes.forEach((texture, index) => {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      const [pw, ph] = index ? [w, h] : [width, height];
      const at = layout[index]!.offset;
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, pw, ph, gl.RED, gl.UNSIGNED_BYTE, buffer, at);
    });
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    this.buffers.push(buffer);
    return picture;
  }
}

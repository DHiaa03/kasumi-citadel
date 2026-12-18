const { execFileSync } = require('node:child_process')
const fs = require('node:fs')
process.chdir(__dirname)
for (const input of ['wide.mp4', 'vertical.mp4', 'kasumi.wav']) {
  if (!fs.existsSync(input)) throw new Error('Missing trailer/' + input)
}
for (const [master, cut] of [['wide', 'Trailer'], ['vertical', 'Vertical']]) {
  execFileSync('ffmpeg', [
    '-nostdin', '-y', '-i', master + '.mp4', '-i', 'kasumi.wav',
    '-vf', 'eq=gamma=1.065:saturation=1.045,fade=t=out:st=28.42:d=0.38',
    '-c:v', 'libx264', '-preset', 'medium', '-threads', '9', '-crf', '17',
    '-maxrate', '14M', '-bufsize', '20M', '-g', '60', '-profile:v', 'high',
    '-level', '4.1', '-colorspace', 'bt709', '-color_trc', 'bt709',
    '-color_primaries', 'bt709', '-pix_fmt', 'yuv420p', '-c:a', 'aac',
    '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart',
    '-metadata', 'title=Kasumi | The Floating Citadel', '../docs/Kasumi-' + cut + '.mp4'
  ], { stdio: 'inherit' })
}

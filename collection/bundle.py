"""Verify the ten delivered MP4s, export a visual index, and pack originals losslessly."""
from concurrent.futures import ThreadPoolExecutor
import subprocess
import zipfile

from PIL import Image
from assemble import OUT, SCENES, probe, single


def verify(i):
    clip=single(i)
    probe(clip,15)
    subprocess.run(['ffmpeg','-v','error','-xerror','-threads','2','-i',clip,'-map','0:v','-map','0:a','-f','null','-'],check=True)
    return clip


def index():
    poster=Image.new('RGB',(5*288+4*4,2*512+4),'#f3ecd9')
    for i in range(len(SCENES)):
        # Use frames from the individual files, respecting each scene's framing.
        sec=(9.3,6.6,5.1,5.5,7.6,13.4,12,8.2,4.2,4.1)[i]
        raw=subprocess.check_output(['ffmpeg','-v','error','-ss',str(sec),'-i',single(i),'-frames:v','1','-vf','scale=288:512:flags=lanczos','-pix_fmt','rgb24','-f','rawvideo','-'])
        poster.paste(Image.frombytes('RGB',(288,512),raw),(i%5*292,i//5*516))
    poster.save(OUT/'十景预览.jpg',quality=94,subsampling=0)


if __name__=='__main__':
    with ThreadPoolExecutor(max_workers=2) as pool:
        files=list(pool.map(verify,range(len(SCENES))))
    index()
    target=OUT/'把南宁装进口袋-十支单片.zip'
    with zipfile.ZipFile(target,'w',zipfile.ZIP_STORED) as z:
        for clip in files:z.write(clip,clip.name)
    with zipfile.ZipFile(target) as z:
        assert z.namelist()==[clip.name for clip in files]
        assert z.testzip() is None
    print('Verified ten decoded clips and their archive:',target)

"""Render Pocket Nanning scenes, keep individual films and assemble chaptered editions."""
import argparse
import fcntl
import json
import os
import subprocess
import wave
from pathlib import Path

import numpy as np

OUT = Path(__file__).resolve().parent
ROOT = OUT.parent
WORK = OUT / 'work'
SINGLES = OUT / '单片'
SOURCE = ROOT / 'qingxiu/assets/music/gentle-story.mp3'
SCENES = [
    # folder, chapter, short edit in point and duration (seconds)
    ('qingxiu', '青秀山', 0, 8),
    ('sanjie', '三街两巷', 5.8, 4),
    ('baihuo', '南宁百货大楼', 3.6, 4),
    ('nicec', '南宁国际会展中心', 3.9, 5),
    ('mixc', '南宁万象城', 5.6, 4),
    ('bridge', '邕江与南宁大桥', 7.5, 5),
    ('fengling', '凤岭儿童公园摩天轮', 7.4, 5),
    ('jianzheng', '建政路夜市', 5.2, 4),
    ('zhongshan', '中山路夜市', 3, 4),
    ('tingzi', '亭子码头', 8, 7),
]
# Fit the egret flyby and the last reflection in the short cut.
SHORT_SPEED = {'qingxiu': 1.3, 'bridge': 1.5}
FPS, RATE = 30, 48000
ATTRIBUTION = ('地图数据 © OpenStreetMap contributors, ODbL https://www.openstreetmap.org/copyright '
               '| 地形 Terrarium / AWS Open Data | 配乐 Gentle Story | Pocket City · huashu-motion')
ENCODE = ['-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-g','60','-threads','4','-video_track_timescale','15360']


def run(*args, **kwargs):
    return subprocess.run(list(map(str,args)), check=True, **kwargs)


def ff(*args):
    run('ffmpeg','-nostdin','-hide_banner','-loglevel','error','-xerror','-y',*args)


def probe(file, duration, audio=True, chapters=0):
    data=json.loads(run('ffprobe','-v','error','-show_streams','-show_chapters','-of','json',file, capture_output=True).stdout)
    v=next(s for s in data['streams'] if s['codec_type']=='video')
    assert (v['width'],v['height'],v['avg_frame_rate'],int(v['nb_frames']),v['codec_name'])==(1080,1920,'30/1',duration*FPS,'h264'), (file,v)
    assert abs(float(v['duration'])-duration)<.001
    if audio:
        a=next(s for s in data['streams'] if s['codec_type']=='audio')
        assert a['codec_name']=='aac' and a['channels']==2 and abs(float(a['duration'])-duration)<.025, (file,a)
        assert len(data['chapters'])==chapters
        if chapters:
            assert [c['tags']['title'] for c in data['chapters']]==[s[1] for s in SCENES]
            assert float(data['chapters'][-1]['end_time'])==duration
    print(file.name, duration,'seconds',v['nb_frames'],'frames',round(file.stat().st_size/1000000,1),'MB',flush=True)


def soundtrack():
    # Align the two musical phrases on the same downbeat, then blend across it.
    audio=np.frombuffer(run('ffmpeg','-v','error','-i',SOURCE,'-t','174','-ar',RATE,'-ac','2','-f','f32le','-',capture_output=True).stdout,np.float32).reshape(-1,2)
    beat=60/84
    def phrase(bar):
        return round((.742+4*beat*bar)*RATE)
    for length,join,skip in [(150,12,8),(50,11,43)]:
        n=length*RATE
        a,b=phrase(join),phrase(join+skip)
        fade=round(.16*RATE)
        music=audio[:n].copy()
        music[a:]=audio[b:b+n-a]
        weight=np.linspace(0,1,2*fade,dtype=np.float32)[:,None]
        music[a-fade:a+fade]=(1-weight)*audio[a-fade:a+fade]+weight*audio[b-fade:b+fade]
        # Smooth changes in level while keeping the natural piano decay at the end.
        music*=.65
        def chime(at,hz,amp,pan):
            t=np.arange(round(2.4*RATE),dtype=np.float32)/RATE
            ring=(np.sin(2*np.pi*hz*t)+.25*np.sin(2*np.pi*hz*2.03*t)+.09*np.sin(2*np.pi*hz*3.7*t))
            ring*=amp*np.exp(-3.9*t)*np.minimum(1,t*125)
            offset=int(at*RATE)
            music[offset:offset+len(t)]+=ring[:,None]*np.array([1-pan,1+pan],np.float32)
        for cue,hz in [(3.60,1318.51),(6.46,1760),(6.67,2217.46)]:
            chime(cue/(SHORT_SPEED['qingxiu'] if length==50 else 1),hz,.045,.18)
        wheel=97.89 if length==150 else 32.17
        for i,hz in enumerate([659.26,880,1108.73]):chime(wheel+i*beat/2,hz,.029,-.3+i*.26)
        music[:2400]*=np.linspace(0,1,2400)[:,None]
        music[-RATE:]*=np.linspace(1,0,RATE)[:,None]
        music=np.tanh(music)*.94
        with wave.open(str(WORK/f'{length}.wav'),'wb') as w:
            w.setparams((2,2,RATE,n,'NONE','NONE')); w.writeframes((music*32767).astype('<i2').tobytes())
        print('Soundtrack',length,'seconds, peak',round(20*np.log10(abs(music).max()),1),'dBFS')


def video(i):
    return WORK/(SCENES[i][0]+'.mp4')


def single(i):
    return SINGLES/f'{i+1:02d}-{SCENES[i][1]}.mp4'


def render(i):
    name,title,_,_=SCENES[i]
    proj=ROOT/name
    om=os.environ.get('OM_FILM') or Path.home()/'.omp/agent/skills/huashu-motion/bin/om'
    with (WORK/'renderer.lock').open('w') as lock:
        # Keep the total number of browser contexts bounded on a 16 GB workstation.
        fcntl.flock(lock,fcntl.LOCK_EX)
        print('Rendering',name,flush=True)
        run(om,'check',proj,'--samples','10')
        run(om,'render',proj,'--silent','--workers',os.environ.get('FILM_WORKERS','4'))
    file=max((proj/'out').glob('*.mp4'),key=lambda p:p.stat().st_mtime_ns)
    package(i,file)


def package(i,file):
    name,title,_,_=SCENES[i]
    probe(file,15,audio=False)
    ff('-i',file,'-map','0:v:0',*ENCODE,'-an',video(i))
    audio=['-ss',str(i*15),'-i',WORK/'150.wav','-af','afade=t=in:d=0.32,afade=t=out:st=14:d=1']
    if name in ('qingxiu','nicec'):
        audio=['-i',ROOT/name/'assets/sound.wav']
    ff('-i',video(i),*audio,'-map','0:v','-map','1:a','-t','15','-c:v','copy','-c:a','aac','-b:a','224k','-ar',RATE,'-ac','2',
       '-metadata','title='+title,'-metadata','album=把南宁装进口袋','-metadata','comment='+ATTRIBUTION,'-movflags','+faststart',single(i))
    probe(single(i),15)
    inspect(single(i),WORK/f'{name}.jpg',1,5,3)
    run(os.environ.get('OM_FILM') or Path.home()/'.omp/agent/skills/huashu-motion/bin/om','qa',single(i))


def inspect(src,target,fps,cols,rows):
    ff('-i',src,'-vf',f'fps={fps},scale=216:384:flags=lanczos,tile={cols}x{rows}','-frames:v','1','-q:v','2',target)


def master(short):
    length=50 if short else 150
    title='把南宁装进口袋'+('·精剪版' if short else '·完整版')
    path=OUT/(title+'.mp4')
    meta=[';FFMETADATA1','title='+title,'comment='+ATTRIBUTION]
    offset=0
    inputs=[]; filters=[]; cuts=[]
    for i,(name,chapter,start,secs) in enumerate(SCENES):
        probe(single(i),15)
        if not short: start,secs=0,15
        meta+=['[CHAPTER]','TIMEBASE=1/1000',f'START={offset*1000}',f'END={(offset+secs)*1000}','title='+chapter]
        offset+=secs
        if short:
            speed=SHORT_SPEED.get(name,1)
            inputs+=['-threads','2','-ss',start,'-t',secs*speed,'-i',video(i)]
            filters.append(f'[{i}:v]setpts=(PTS-STARTPTS)/{speed},fps=30,trim=end_frame={secs*FPS},setpts=N/(30*TB)[v{i}]')
        else:cuts.append(f"file '{video(i).name}'")
    assert offset==length
    tags=WORK/f'{length}.ffmeta';tags.write_text('\n'.join(meta)+'\n')
    if short:
        filters.append(''.join(f'[v{i}]' for i in range(len(SCENES)))+f'concat=n={len(SCENES)}:v=1:a=0[cut]')
        mapping=['-filter_complex',';'.join(filters),'-map','[cut]',*ENCODE]
        audio=len(SCENES)
    else:
        manifest=WORK/'full.ffconcat';manifest.write_text('\n'.join(cuts)+'\n')
        inputs=['-f','concat','-i',manifest];mapping=['-map','0:v','-c:v','copy'];audio=1
    ff(*inputs,'-i',WORK/f'{length}.wav','-f','ffmetadata','-i',tags,*mapping,'-map',f'{audio}:a','-map_metadata',audio+1,'-map_chapters',audio+1,
       '-c:a','aac','-b:a','224k','-movflags','+faststart',path)
    probe(path,length,chapters=10)
    ff('-i',path,'-map','0:v','-map','0:a','-f','null','-')
    inspect(path,WORK/f'{length}.jpg',f'1/{length//50}',10,5)


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('action',choices=['sound','render','package','full','short'])
    parser.add_argument('scene',nargs='?',choices=[x[0] for x in SCENES])
    parser.add_argument('file',nargs='?',type=Path)
    args=parser.parse_args()
    WORK.mkdir(exist_ok=True);SINGLES.mkdir(exist_ok=True)
    if args.action=='sound':soundtrack()
    elif args.action in ('short','full'):master(args.action=='short')
    else:
        index=[x[0] for x in SCENES].index(args.scene)
        if args.action=='render':render(index)
        else:package(index,args.file)

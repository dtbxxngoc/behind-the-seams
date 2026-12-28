import subprocess,os,glob,json
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
A='/home/claude/bts/assets'
# --- book spreads: 68 pages of the V5 render, slug strip removed
import sys; sys.path.insert(0,'/home/claude/v5'); import book; from core import S
os.makedirs('/tmp/bk',exist_ok=True)
0 and subprocess.run('pdftoppm -r 110 -png /home/claude/v5/b.pdf /tmp/bk/p',shell=True,check=True)
man=[]
for i,s in enumerate(S,1):
    f=sorted(glob.glob(f'/tmp/bk/p-{i:02d}.png'))[0]; im=Image.open(f).convert('RGB'); w,h=im.size; im=im.crop((0,0,w,round(h*250/259)))
    slug=s['name'] if s['kind']=='page' else f"{s['l']}-{s['r']}-open-"+str(i)
    nm=f"spread-{i:02d}.webp"; im.thumbnail((1640,1640)); im.save(f'{A}/book/{nm}','WEBP',quality=80)
    man.append(dict(file=nm,left=s['l'],right=s['r'],state='open' if s['kind']=='open' else 'closed',key=s['name'] if s['kind']!='open' else None))
json.dump(man,open('/tmp/bookman.json','w'),ensure_ascii=False,indent=1)
# --- posters (brief numbering) -> file numbering
MAP=[('01','01_The_Price_Tag'),('02','02_Tip_of_the_Haul'),('03','03_Receipt_Parachute'),('04','04_The_Shadow_Worker'),('05','05_The_Hidden_Water_Cost'),('06','06_The_Other_Side'),('07','08_Closed_Loop'),('08','10_Your_Footprint'),('09','11_Who_Is_Behind_You'),('10','12_They_Are_Circling'),('11','13_Layered_Look'),('12','14_Who_Is_Shopping_Who'),('13','15_Over_Time'),('14','16_Next_Big_Drop'),('15','17_Same_Shirt_Next_Life'),('16','18_Bar_Code')]
for n,f in MAP:
    im=Image.open(f'/home/claude/ps/out/2_FULL/{f}.jpg').convert('RGB')
    a=im.resize((1200,1800),Image.LANCZOS); a.save(f'{A}/posters/poster-{n}.webp','WEBP',quality=82)
    a.resize((520,780),Image.LANCZOS).save(f'{A}/posters/poster-{n}-sm.webp','WEBP',quality=78)
    lo=Image.open(f'/home/claude/ps/out/1_LOGO_ONLY/{f}.jpg').convert('RGB').resize((1200,1800),Image.LANCZOS); lo.save(f'{A}/poster-layers/poster-{n}-photo.webp','WEBP',quality=82)
    fid=f[:2]; c=f'/home/claude/ps/art/c{fid}.png'
    if os.path.exists(c):
        cu=Image.open(c).convert('RGBA'); bb=cu.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox()
        cu=cu.crop(bb); cu.thumbnail((900,1350)); cu.save(f'{A}/poster-layers/poster-{n}-cutout.webp','WEBP',quality=84)
        json.dump(dict(box=bb,src=[1024,1536]),open(f'{A}/poster-layers/poster-{n}-cutout.json','w'))
print('ok')

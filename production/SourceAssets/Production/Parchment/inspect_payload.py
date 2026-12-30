"""Read the HTML offline. No browser, network, external modules or game execution."""
from pathlib import Path
from hashlib import sha256
from base64 import b64encode
from zipfile import ZipFile
import argparse, re, gzip, json

BASE=Path(__file__).resolve().parent
DIR=BASE.parents[2]/'Builds'
PACK=DIR/'DeskboundGods-RC52-Web.zip'

def digest(buf):
    return sha256(buf).hexdigest()

def unpack(data):
    html=data.decode('utf-8')
    payloads=re.findall(r'<script(?: id="(?:engine|cues)")? type="application/octet-stream">([^<]*)</script>',html)
    if len(payloads)!=5:raise ValueError('expected engine, three model blocks and sound')
    line=re.findall(r'^api\.book=openBook\((.*)\)$',html,re.M)
    if len(line)!=1:raise ValueError('missing index')
    alphabet,tables=json.loads('['+line[0]+']')
    standard=''.join(chr(k) for k in range(33,127) if chr(k) not in '<>&')
    if alphabet!=standard:raise ValueError('unexpected alphabet')
    codes={c:i for i,c in enumerate(standard)}
    def binary(word,size):
        if len(word)!=2*((size*8+12)//13):raise ValueError('unexpected length')
        # Decode in groups of eight pairs (= 13 bytes), independently
        # of the JS byte accumulator. Reject padding with high bits set.
        buf=bytearray()
        for k in range(0,len(word),16):
            chunk=word[k:k+16]
            n=0
            for p in reversed(range(0,len(chunk),2)):
                d=codes[chunk[p]]+91*codes[chunk[p+1]]
                if d>=8192:raise ValueError('bad pair')
                n=n*8192+d
            buf.extend(n.to_bytes(min(13,size-len(buf)),'little'))
        if len(buf)!=size:raise ValueError('record length')
        return bytes(buf)
    mark=re.findall(r'window\.firstBell\.book\.boot\(document\.currentScript\.previousElementSibling,document\.currentScript\.nonce,(\d+),(\d+),"([a-f0-9]{64})"\)',html)
    if len(mark)!=1:raise ValueError('program descriptor')
    size,n,expected=mark[0]
    program=gzip.decompress(binary(payloads[0],int(size)))
    if digest(program)!=expected or len(program)!=int(n):raise ValueError('program mismatch')
    blocks=[]
    for text,table in zip(payloads[1:],tables,strict=True):
        buf=binary(text,sum(n for _,n in table))
        offset=0
        entries={}
        for key,n in table:
            if key in entries or n<=0:raise ValueError('bad entry')
            entries[key]=b64encode(buf[offset:offset+n]).decode('ascii')
            offset+=n
        blocks.append(json.dumps(entries,separators=(',',':')))
    return program,blocks,payloads

def compare(data,previous):
    program,blocks,payloads=unpack(data)
    old=previous.read_text('utf8')
    start=old.index('"use strict";(()=>',old.index('<script>window.firstBell.part(1);'))
    core=old[start:old.index('/*! Bundled license information:',start)]
    spec=';'+core.replace('Af="RC51 ','Af="RC52 ').replace('DeskboundGods-RC51-','DeskboundGods-RC52-')
    if spec.encode()!=program:raise ValueError('changed runtime')
    if blocks!=re.findall(r'<script [^>]*type="application/json">(.*?)</script>',old,re.S):raise ValueError('changed art or sound')
    return dict(sha256=digest(data),previous=digest(previous.read_bytes()),engine=digest(program),engineBytes=len(program),
                embedded=[digest(s.encode()) for s in blocks],packed=[digest(s.encode()) for s in payloads],
                script=digest(Path(__file__).read_bytes()),sameProgramExceptBuildIdAndSeparator=True,identicalJSON=True)

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--web',type=Path,default=PACK)
    p.add_argument('--program',type=Path,help='Optional new text file for inspecting the recovered program')
    p.add_argument('--compare',action='store_true',help='Compare to the local RC51 input and record the result')
    opt=p.parse_args()
    with ZipFile(opt.web) as z:
        data=z.read('index.html')
    engine,records,_=unpack(data)
    print('Engine',len(engine),digest(engine),'blocks',[len(json.loads(t)) for t in records])
    if opt.program:
        with opt.program.open('xb') as f:f.write(engine)
    if opt.compare:
        result=compare(data,DIR/'神明的桌面-空碟-RC51.html')
        (DIR/'Production/Parchment/inspected.json').write_text(json.dumps(result,indent=2),'utf8')
        print('Engine and all four blocks matched the RC51 source')

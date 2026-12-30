"""Additional browser paths, grouped for independent execution."""
import subprocess,sys
groups=[['shortfield','short','wary'],['shortfield-small','shortnight-small','wary-small']]
group=int(sys.argv[1])
for name in groups[group]:
    subprocess.run(['node','edges.mjs','stage',name],check=True)
if group==1:subprocess.run(['node','revisit.mjs','stage','cap'],check=True)

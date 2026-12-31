import re,sys
for m in re.finditer(r'<node [^>]*>',open('hasil/u.xml').read()):
    if re.search(r'(text|content-desc)="'+sys.argv[1],m[0]):
        a=list(map(int,re.findall(r'\d+',re.search(r'bounds="([^"]*)"',m[0])[1])));print((a[0]+a[2])//2,(a[1]+a[3])//2);break

import json, sys
src, out = sys.argv[1], sys.argv[2]
# Proper names for the brightest stars, by HR number (checked against Bayer names below).
NAMES = {2491:"Sirius",2326:"Canopus",5340:"Arcturus",7001:"Vega",1708:"Capella",1713:"Rigel",
 2943:"Procyon",2061:"Betelgeuse",472:"Achernar",7557:"Altair",1457:"Aldebaran",6134:"Antares",
 5056:"Spica",2990:"Pollux",8728:"Fomalhaut",7924:"Deneb",3982:"Regulus",2891:"Castor",424:"Polaris",
 1790:"Bellatrix",1903:"Alnilam",1791:"Elnath",5191:"Alkaid",4905:"Alioth",4301:"Dubhe",15:"Alpheratz",
 168:"Schedar",1017:"Mirfak",936:"Algol",617:"Hamal",6879:"Kaus Australis",7121:"Nunki",8162:"Alderamin",
 6556:"Rasalhague",5793:"Alphecca",4534:"Denebola",1165:"Alcyone",2618:"Adhara",3748:"Alphard",8308:"Enif"}
stars=[]; names={}
for line in open(src):
    line=line.rstrip("\n")
    if len(line) < 107 or not line[75:77].strip() or not line[102:107].strip(): continue
    hr=int(line[0:4]); mag=float(line[102:107])
    if mag > 6.0: continue
    ra=(int(line[75:77])+int(line[77:79])/60+float(line[79:83])/3600)*15
    dec=(int(line[84:86])+int(line[86:88])/60+int(line[88:90])/3600)*(-1 if line[83]=='-' else 1)
    bv=line[109:114].strip(); bv=float(bv) if bv else 0.6
    if hr in NAMES:
        names[len(stars)]=NAMES[hr]; print(hr, NAMES[hr], line[4:14], mag, file=sys.stderr)
    stars.append([round(ra,3),round(dec,3),round(mag,2),round(bv,2)])
missing=set(NAMES.values())-set(names.values())
assert not missing, missing
json.dump({"stars":stars,"names":names}, open(out,"w"), separators=(",",":"))
print(len(stars), "stars", file=sys.stderr)

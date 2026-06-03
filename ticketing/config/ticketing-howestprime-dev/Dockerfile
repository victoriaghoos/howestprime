# 1. BASE IMAGE: Specificeert welke basis-image (runtime) gebruikt moet worden.
# We pinnen de versie vast op '2.2.4' in plaats van 'latest' te  gebruiken (Version Pinning).
FROM denoland/deno:2.2.4

# 2. WORKDIR: Stelt de actieve werkmap in binnenin de container.
WORKDIR /app

# 3. COPY: Kopieert de Deno applicatiecode van onze lokale machine naar de werkmap in de container.
COPY . .

# 4. RUN: Voert een commando uit tijdens het bouwen van de image.
# We verwijderen lokale mappen zoals 'node_modules' en 'data': om lokale vervuiling weg te gooien, zodat we garanderen dat de container vanaf een clean slate start. dit houdt de image 'immutable'.
RUN rm -rf node_modules && rm -rf data && deno cache src/Main/Main.ts

# 5. CMD: Het standaardcommando dat wordt uitgevoerd zodra de container opstart.
# Deno is 'secure by default' en heeft standaard tot niets toegang. Door de 
# vlaggen (--allow-net, --allow-env, etc.) mee te geven, passen we het 'Principle of Least Privilege' toe.
CMD ["run", "--allow-env", "--allow-net", "--allow-read", "--allow-write", "--allow-run", "--allow-sys", "src/Main/Main.ts"]
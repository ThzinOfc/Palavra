import json

palavras_validas = []

# Lê o dicionário sem acentos do IME-USP
with open('br-sem-acentos.txt', 'r', encoding='utf-8') as arquivo:
    for linha in arquivo:
        palavra = linha.strip().upper()
        
        # Filtra apenas as palavras que têm exatamente 5 letras e sem hífens
        if len(palavra) == 5 and palavra.isalpha():
            palavras_validas.append(palavra)

# O próprio Python vai criar o arquivo palavras.js na pasta
with open('palavras.js', 'w', encoding='utf-8') as f:
    f.write(f"const targetWords = {json.dumps(palavras_validas)};\n")
    f.write(f"const validWords = {json.dumps(palavras_validas)};\n")

print(f"Sucesso! O arquivo palavras.js foi criado com {len(palavras_validas)} palavras.")
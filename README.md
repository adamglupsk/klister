# StickyBoard

En liten lapptavla för Mac och mobil. Lappar kan flyttas, ändra färg, storlek och öppnas i egna webbläsarfönster. Ändringar sparas lokalt i webbläsaren.

## Kör lokalt

Öppna en terminal i mappen och kör `python3 -m http.server 8080`. Öppna sedan http://localhost:8080. Använd samma adress och port varje gång för att nå dina lokala anteckningar.

## GitHub Pages

1. Lägg filerna i ett GitHub-repo, inklusive den dolda mappen .github.
2. Välj Settings → Pages → Build and deployment → GitHub Actions.
3. Kör arbetsflödet Deploy StickyBoard under Actions, eller pusha till main.
4. Öppna adressen som visas efter publicering. På iPhone kan du välja Dela → Lägg till på hemskärmen i Safari.

## Synk

Öppna kugghjulet. Ange en GitHub-token med åtkomst till Gists. För första synken lämnar du Gist-ID tomt, sparar och trycker Synka. Kopiera ID:t som visas i inställningarna till den andra enheten tillsammans med en token. Tryck Synka på respektive enhet för att hämta och sammanfoga ändringar. Senast ändrade version per lapp vinner.

Token hålls i sidans minne och behöver anges igen när sidan laddas om. En olistad Gist är åtkomlig för alla med dess länk. Anteckningarna är inte krypterade. Använd inte känslig information. Export och import av JSON finns i inställningarna.

## Mac

Öppna en lapps pil för ett eget webbläsarfönster. Webbläsaren avgör hur fönstret visas. Fönstren har ingen garanti för att ligga över andra appar. Mobilens storleksändring beror på webbläsarens stöd för resize.

## Begränsningar

Synkning startas manuellt. Samtidiga ändringar av samma lapp kan skrivas över enligt tidsstämpeln. GitHub Gist saknar atomisk konfliktkontroll i denna version. Vid byte av webbläsare eller rensning av webbplatsdata kan lokala lappar försvinna. Exportera en säkerhetskopia.

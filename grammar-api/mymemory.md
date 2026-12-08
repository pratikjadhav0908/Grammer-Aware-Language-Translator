# MyMemory Translation API

## Purpose
Translates corrected text into the selected target language.

## Endpoint
GET https://api.mymemory.translated.net/get

## Parameters
- q: Text to translate
- langpair: Source and target language pair

## Integration
The Spring Boot TranslationService communicates with MyMemory to translate the corrected text.

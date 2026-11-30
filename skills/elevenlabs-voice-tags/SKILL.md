---
name: elevenlabs-voice-tags
description: Add professional audio tags and SSML markup to voiceover scripts for ElevenLabs text-to-speech synthesis. Includes emotional tags, pauses, emphasis, and pronunciation control for natural-sounding AI voices. Based on official Eleven v3 documentation. CRITICAL - SSML does NOT work with v3 web interface.
tags: [audio, voiceover, elevenlabs, tts, speech-synthesis, ssml, eleven-v3]
version: 2.1.0
---

# ElevenLabs Voice Tags Skill

Add professional audio tags and SSML markup to voiceover scripts for natural, engaging ElevenLabs text-to-speech synthesis.

## When to Use This Skill

- Creating voiceover scripts for videos, presentations, or podcasts
- Adding emotional expression to ElevenLabs TTS output
- Controlling pacing, pauses, and pronunciation in speech synthesis
- Making technical or business content sound more natural and engaging

## Supported Audio Tags (Eleven v3 Models Only)

### Laughter & Joy
```
[laughs]           - Natural laughter
[laughs harder]    - Intense laughter
[starts laughing]  - Begin laughing
[chuckles]         - Light laugh
[wheezing]         - Wheezing laugh
[snorts]           - Snorting laugh
```

### Emotional Expression
```
[sighs]            - Express relief/frustration
[exhales]          - Breathing out
[gasps]            - Surprise or shock
[crying]           - Emotional crying
[excited]          - Energetic delivery
[curious]          - Questioning tone
[sarcastic]        - Sarcastic delivery
[mischievously]    - Playful/mischievous tone
```

### Professional Delivery (Best for Business/Technical)
```
[clears throat]    - Professional attention-getter
[confident]        - Authoritative tone (custom - not in official docs)
[thoughtful]       - Contemplative tone (custom - not in official docs)
```

### Voice Control & Pauses (Eleven v3)
```
[whispers]         - Soft, confidential delivery
[pause]            - Natural pause (1-2 seconds)
[long pause]       - Extended pause (3 seconds)
```

**Pause Methods for Eleven v3 (SSML doesn't work!):**
```
--                 - Short pause (~0.5 seconds)
-- --              - Medium pause (~1 second)
-- -- --           - Long pause (~2 seconds)
...                - Ellipsis for hesitant/contemplative pause
```

### Body Sounds
```
[swallows]         - Swallowing sound
[gulps]            - Gulping sound
```

### Experimental Tags (Use with Caution)
```
[sings]            - Singing delivery
[strong X accent]  - Accent control (replace X with accent name)
[woo]              - Excitement sound
[applause]         - Clapping/applause sound effect
[gunshot]          - Gunshot sound effect
[explosion]        - Explosion sound effect
[fart]             - Fart sound (yes, really)
```

## SSML Tags (Turbo V2, Flash V2, English V1 - NOT Eleven v3!)

⚠️ **CRITICAL WARNING**: SSML tags do NOT work with Eleven v3 in the web interface!
- If you use `<break time="2.0s"/>` with v3, it will be **read aloud as text**
- SSML only works with: Turbo V2, Flash V2, English V1, or via API with supported models
- For Eleven v3, use the **dash method** (--) shown above instead

### Break/Pause Control (NOT v3!)
```xml
<break time="0.5s"/>   - Half second pause (Turbo V2/Flash V2/English V1 only)
<break time="1.0s"/>   - One second pause (Turbo V2/Flash V2/English V1 only)
<break time="2.0s"/>   - Two second pause (Turbo V2/Flash V2/English V1 only)
<break time="3.0s"/>   - Maximum pause (Turbo V2/Flash V2/English V1 only)
```

### Emphasis
```xml
<emphasis level="strong">important word</emphasis>
<emphasis level="moderate">notable word</emphasis>
<emphasis level="reduced">downplayed word</emphasis>
```

### Pronunciation (Eleven Flash v2, Turbo v2, English v1)
```xml
<phoneme alphabet="ipa" ph="təˈmeɪtoʊ">tomato</phoneme>
<phoneme alphabet="x-arpabet" ph="T AH0 M EY1 T OW0">tomato</phoneme>
```

## Official Eleven v3 Prompting Best Practices

### Prompt Length Matters
- **Avoid very short prompts** - Short text produces inconsistent results
- **Sweet spot**: Texts exceeding **250 characters** produce more consistent results
- Longer prompts give the AI more context for natural delivery

### Punctuation Controls Delivery
- **Ellipses (...)** - Creates pauses and emphasis
  - Example: "Wait... what?" produces natural pause
- **Capitalization** - Increases stress on words
  - Example: "This is AMAZING" emphasizes "AMAZING"
- **Standard punctuation** - Establishes natural rhythm
  - Periods create full stops, commas create brief pauses

### Voice Selection is Critical
- **Match tags to voice character** - "A whispering voice won't suddenly shout"
- Voice's training samples affect tag effectiveness
- Some voices work better with certain emotional tags than others
- Test different voices to find best match for your content

### Stability Settings Guide

Choose based on your use case:

**Creative (Lower Stability 30-50%)**
- More expressive and dynamic delivery
- Prone to audio hallucinations (unwanted sounds)
- Best for: Character voices, storytelling, dramatic content

**Natural (Medium Stability 50-70%) ✅ RECOMMENDED**
- Balanced expressiveness and stability
- Closest to original voice reference
- Best for: Most content, business presentations, tutorials

**Robust (High Stability 70-90%)**
- Highly stable, predictable output
- Less responsive to directional prompts and tags
- Best for: Technical content requiring consistency, audiobooks

### Best Practices for Professional/Technical Content
1. **Use sparingly** - Too many tags reduce naturalness
2. **Strategic pauses** - Use `<break time="1.5s"/>` between major sections
3. **Subtle emotion** - Use `[clears throat]` or professional tags
4. **Clear transitions** - Mark section changes with `[pause]`
5. **250+ characters** - Keep prompts longer for consistency

### For Business Presentations
- Start strong: `[confident]` or `[clears throat]` for introduction
- Technical terms: Use `<break time="0.5s"/>` after complex terms
- Key points: Add `<emphasis level="strong">` to critical info
- Conclusions: Use `[thoughtful]` before summary statements

### For Demo Videos
- Scene transitions: `<break time="2.0s"/>` between segments
- Feature highlights: `[excited]` for impressive capabilities
- Instructions: `[thoughtful]` for step-by-step guidance
- Call to action: `[confident]` for closing statements

## Model Compatibility

| Tag Type | Eleven v3 | Eleven v2 | Turbo v2 | Flash v2 |
|----------|-----------|-----------|----------|----------|
| Audio tags `[laughs]` | ✅ | ❌ | ❌ | ❌ |
| Dash pauses `--` | ✅ | ✅ | ✅ | ✅ |
| SSML `<break>` (web UI) | ❌ | ❌ | ✅ | ✅ |
| SSML `<break>` (API) | ⚠️ | ✅ | ✅ | ✅ |
| SSML `<emphasis>` | ❌ | ✅ | ✅ | ✅ |
| SSML `<phoneme>` | ❌ | ❌ | ✅ | ✅ |

**Key Points:**
- ❌ **Eleven v3 web interface does NOT support SSML tags** - they will be read aloud
- ✅ **Use dashes (--) for pauses in v3** instead of SSML
- ⚠️ **v3 SSML via API** may work but is not recommended - use dash method instead
- ✅ **Audio tags only work with v3** - not available in older models

## Usage Examples

### Example 1: Professional Business Demo
```xml
<speak>
[confident] This is a demonstration of an email triage automation system built by Acme Co.
<break time="1.0s"/>
[thoughtful] We'll show how N8N and AI can automatically process medical appointment requests.
<break time="2.0s"/>
</speak>
```

### Example 2: Technical Tutorial
```xml
<speak>
The system uses <emphasis level="strong">N8N workflow automation</emphasis> with OpenRouter's GPT-3.5 AI.
<break time="1.0s"/>
It monitors Microsoft Outlook, classifies emails, validates required information,
<break time="0.5s"/>
and automatically organizes them into appropriate folders.
<break time="2.0s"/>
</speak>
```

### Example 3: Feature Highlight
```xml
<speak>
[excited] This Acme automation processes emails in <emphasis level="strong">under 3 seconds</emphasis>
<break time="0.5s"/>
using a 12-node N8N workflow.
<break time="1.0s"/>
[confident] Implementation time: approximately 15 minutes.
<break time="2.0s"/>
</speak>
```

## Common Mistakes to Avoid

❌ **Too many tags**: `[excited] This [confident] system [thoughtful] works [laughs] great!`
   - Sounds unnatural and robotic

✅ **Strategic placement**: `[confident] This system works great. [pause] Let me show you how.`
   - Natural flow with purposeful emphasis

❌ **Long pauses everywhere**: `<break time="3.0s"/>` after every sentence
   - Makes content drag and lose engagement

✅ **Varied pauses**: Mix 0.5s, 1.0s, and 2.0s based on context
   - Maintains natural rhythm and pacing

❌ **Wrong phoneme alphabet**: Using IPA when CMU Arpabet works better
   - CMU Arpabet is more reliable for current models

✅ **Test pronunciation**: Use CMU Arpabet first, test output
   - More predictable and consistent results

❌ **Very short prompts**: Single sentences or under 250 characters
   - Produces inconsistent and unpredictable results

✅ **Longer prompts**: 250+ characters with proper context
   - More consistent and natural delivery

## Important Limitations & Warnings

### Model-Specific Constraints
- **Audio tags (`[laughs]`, `[sighs]`)** only work with **Eleven v3 models**
- **Professional Voice Clones** are not fully optimized for v3 features
- Some experimental tags show inconsistency across different voices
- Tag effectiveness varies based on voice's training samples

### Stability vs Expression Trade-off
- **Lower stability** = More expressive but prone to hallucinations
- **Higher stability** = More consistent but less responsive to tags
- **Recommended**: Use "Natural" (50-70%) for balanced results

### Voice Limitations
- A whispering voice won't suddenly shout with `[shout]` tag
- Voice character constrains what tags can achieve
- Always test tags with your chosen voice before production

### Professional Voice Clones
⚠️ **Warning**: Professional Voice Clones (custom cloned voices) are not fully optimized for Eleven v3 audio tags. Use with caution and test thoroughly.

## Advanced Features

### Multi-Speaker Dialogues (Eleven v3)
Eleven v3 supports realistic multi-voice conversations:

```xml
<speak>
<voice name="Rachel">
Hey, how's the project going?
</voice>

<voice name="Adam">
[confident] It's going great! We just deployed the new feature.
</voice>

<voice name="Rachel">
[excited] That's awesome! When can we demo it?
</voice>
</speak>
```

**Features:**
- Assign distinct voices from your Voice Library
- Natural overlapping speech
- Realistic timing variations between speakers
- Great for podcasts, interviews, dialogue content

## Integration with CapCut/Video Editing

1. **Mark scene boundaries** with `<break time="2.0s"/>`
2. **Add timestamps in comments** for video sync points
3. **Test generated audio** before final video edit
4. **Adjust pause times** to match visual transitions
5. **Use consistent voice settings** across all scenes

## Voice Settings Recommendations

When using audio tags, adjust these ElevenLabs settings:

- **Stability**: 50-60% (allows natural variation)
- **Clarity/Similarity**: 75-85% (not too robotic)
- **Style Exaggeration**: 0-10% (subtle for business)
- **Speaker Boost**: ON (clarity for technical terms)
- **Model**: Eleven v3 (alpha) for full audio tag support

## Quick Reference

### Essential Tags for Professional Content
**Introduction**: `[clears throat]` - Professional attention-getter
**Authority**: `[confident]` - Authoritative delivery (custom tag)
**Explanations**: `[thoughtful]` - Contemplative tone (custom tag)
**Scene transitions**: `<break time="2.0s"/>` - Between segments
**Technical terms**: `<break time="0.5s"/>` - After complex words
**Key points**: `<emphasis level="strong">text</emphasis>` - Highlight important info
**Natural pauses**: Use ellipses (...) or commas in text
**Stress words**: CAPITALIZE for emphasis

### Settings Cheat Sheet
- **Model**: Eleven v3 (alpha) for audio tags
- **Stability**: 50-70% (Natural - recommended)
- **Clarity/Similarity**: 75-85% (not 95%!)
- **Style Exaggeration**: 0-10% (subtle)
- **Prompt length**: 250+ characters minimum
- **Voice**: Match tags to voice character

### Model Compatibility Quick Check
✅ Eleven v3: Audio tags + SSML + all features
✅ Flash v2/Turbo v2: SSML + phonemes
✅ Eleven v2: SSML only (breaks, emphasis)
❌ Professional Voice Clones: Limited v3 support

---

**Official Documentation**: https://elevenlabs.io/docs/best-practices/prompting/eleven-v3

**Note**: Audio tags (`[laughs]`, `[sighs]`, etc.) only work with Eleven v3 models. SSML tags (`<break>`, `<emphasis>`) work with all models via API. Custom tags like `[confident]` and `[thoughtful]` are not in official docs but work well in practice.

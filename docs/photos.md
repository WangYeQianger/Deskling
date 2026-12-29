# Create a Deskling pet from several photos

[简体中文](photos.zh-CN.md) · [Project home](../README.md)

**Pick 3–6 photos of the same animal and send them to your AI with the [copyable prompt](#copyable-prompt).** The AI returns a short JSON profile describing the pet. Deskling turns those settings into a 3D character and animates the blinks, turns, head rubs and naps. The AI needs no access to your files or desktop.

Want to try it first? Extract the project, open the local `index.html` in a browser and select **Import JSON**. Choose [examples/miso.json](../examples/miso.json) from your copy. The GitHub code view can't run the preview. **Deskling has one custom slot.** Export a profile you want to keep before importing another.

## Pick the photos

Choose views that answer different questions. For a three-photo set, start with a straight-on face, a full side view including the tail, and a rear view. Add the opposite flank and distinctive details if available. Label each photo with a letter and a short caption.

| Photo | What to capture | What it tells the AI |
| --- | --- | --- |
| A | Eye-level front view, both ears in frame | Which side each marking belongs to, ear shape, eye and nose colors |
| B | The animal’s own right side | Muzzle length, right ear and right front paw |
| C | The animal’s own left side | Whether similar markings appear on the other side |
| D | Rear view from slightly above, with the entire tail | Back patch, tail shape and tip color |
| E | Natural standing pose from chest to paws | Build, chest color and both front paws |
| F | Close-up of a distinguishing feature | A forehead blaze or a patch around one eye |

Use soft daylight and photos from the same period if possible. Indoor lamps can turn white fur yellow, a close wide-angle shot can exaggerate a nose, and a curled-up sleeping pose can hide the body shape. A caption like “Use A for color and E for build” helps resolve conflicts. Crop out faces, addresses and phone numbers on tags. Check your AI provider’s data settings before sharing photos. Keep the photos out of the repository and public issues.

**Which side is left?** Start with an unmirrored photo of your pet facing you. The ear on your screen’s left is the animal’s own right ear. Deskling calls it `leftEar`. The same rule applies to `leftEye` and `leftPaw`. A patch stays attached to the same body part as the model turns. If your phone might have flipped the photo, tell the AI a fact you can verify, such as “The animal’s own right ear is black.”

## Copyable prompt

Select **Copy prompt** in the preview or copy the entire block below. Send it with your photos. You can add a line like “Her name is Bean. Keep the black ear, white chest and pale tail tip.” This prompt works independently of the project files.

```text
Use my photos or written description of one animal to create a stylized 3D pet profile for Deskling. Return one valid JSON object only. Omit Markdown fences, explanations, comments, trailing commas and extra fields. Do not call other services, generate pictures, embed the source images or write program code.

Do these checks silently.
1. Identify the three most recognizable features. Prioritize silhouette, main coat color and confirmed one-sided patches. My explicit corrections take priority. Use an unmirrored front view for sides, a profile for ears and muzzle, a standing pose for build, the rear for tail and back, and neutral daylight for colors. Ignore shadows, glare and collars.
2. In an unmirrored front view, left means the viewer’s left, which is the animal’s own right. Reverse that for right. Track the same body part across side and rear views. Never mirror a patch just to make it symmetrical. Omit a patch if its side is uncertain.
3. Use the nearest supported shape. If the chest is hidden, use the main coat color there. If the tail is entirely hidden and undescribed, use none for now. Omit unconfirmed markings. For a multicolored location choose its most distinctive color. Skip details that the fields cannot express.

Include exactly these 10 fields. Use double quotes for keys and strings. Match the spelling and case of the allowed values.
name is a short name of 1–24 characters, ideally 12 or fewer. Use Mochi if unnamed.
ears is one of pointed, round, floppy (short drooping ears), long (upright rabbit ears), tufted (cat ears and whiskers), corgi (wide upright ears and a low body), lop (long drooping rabbit ears and round cheeks). Use short muzzle for cats and rabbits, long for a typical corgi.
tail is one of curled, long, puff, none.
build is one of slim, round, plump.
fur is the main coat color, chest the chest color, eyes the color of both eyes and nose the nose color. Each is a # followed by six hexadecimal digits, such as #D9A15E.
muzzle is short or long.
marks is an array. Use [] for no markings. Each item contains only spot and color. Use the same six-digit #RRGGBB format for color. Pick each spot at most once from leftEar, rightEar, leftCrown, rightCrown, leftEye, rightEye, forehead, back, rump, tailTip, leftPaw, rightPaw. Crown colors the fur below an ear and around the back of the head. Eye means a patch around an eye. Paw means a front paw. Use forehead for the central blaze and rump for a secondary hindquarter patch. Omit tailTip if tail is none.

Format example only. Replace all values with ones appropriate for my pet.
{"name":"Chestnut","ears":"floppy","tail":"long","build":"round","fur":"#B97338","chest":"#FFF1D7","eyes":"#57352A","nose":"#302324","muzzle":"long","marks":[{"spot":"leftEar","color":"#553329"},{"spot":"tailTip","color":"#FFF1D7"}]}

Before answering, check that the JSON parses, all 10 fields are present, values and colors are valid, spots are unique, and sides agree with the front view. Return only the complete JSON object.
```

### If your AI or photo set has limits

- **One photo.** Pick a clear front or three-quarter view. Describe the tail, back and hidden side in words. Leave uncertain features for the next pass.
- **One image per message.** In a single chat, start with “I’ll send photos A through D of the same pet. For each photo, record only the visible features, colors and uncertainties. Wait for my final message before combining them.” After the last photo, send the full prompt. If each image starts a separate chat, collect the observations and paste them together in the last conversation.
- **Text-only AI.** Complete this brief yourself and send it with the full prompt. Write “unknown” where needed.

```text
Pet name and species =
Viewer's left in the unmirrored front view, ear, eye patch and front paw =
Viewer's right in that view, ear, eye patch and front paw =
Ear shape, muzzle length and standing build =
Coat, chest, eye and nose colors in daylight =
Forehead, back, tail shape and tip =
Three features I want to recognize even at desktop size =
```

## Worked example

In photo A, a cream cat has a dark patch around the eye on the viewer’s left. B confirms the patch surrounds the **animal’s own right eye**. Warm lighting in C makes the coat look yellow, so A supplies the daylight color. D shows an orange back patch and a dark tail tip. Try importing this profile.

```json
{
  "name": "Sesame",
  "ears": "pointed",
  "tail": "long",
  "build": "round",
  "fur": "#F1E5D0",
  "chest": "#FFFAEF",
  "eyes": "#719A65",
  "nose": "#B66D67",
  "muzzle": "short",
  "marks": [
    {"spot": "leftEye", "color": "#443A36"},
    {"spot": "back", "color": "#D88A43"},
    {"spot": "tailTip", "color": "#443A36"}
  ]
}
```

The `eyes` field sets both eye colors. The `leftEye` spot colors the fur around one eye. Two photos show the same patch, so it appears once.

## Import, compare and refine

1. Open your local `index.html` and choose **Import JSON**. Paste everything from the first `{` through the final `}`, or choose the AI’s JSON file (16 KiB maximum). If the import fails, send the full error and original JSON back to the same chat and ask for a correction limited to invalid fields or formatting.
2. Check the three most distinctive features from the front. Spin the pet to compare its sides and back, then try a head rub, drag and nap. Check again at desktop size. The silhouette and larger color patches usually read most clearly there.
3. Change just one or two details per pass. Keep your last good copy. Adapt the follow-up below and include the previous JSON and a cropped screenshot of the preview.
4. Export `my-pet.json` when you like the result. On the desktop, right-click the pet, choose **Import JSON** and select that file. The browser and desktop remember their selections separately.

```text
Keep the same ten-field Deskling format. Starting from the attached JSON, change only two details. Move the dark eye patch from the viewer’s left to the viewer’s right in the front view. Change the tail tip to cream #FFF2DB. Preserve all other spots and values. Check for duplicate spots and return only the complete importable JSON, without explanations or Markdown fences.
```

The template suits stylized cats, dogs, rabbits and similar pets. It simplifies complex stripes, mismatched ear shapes and eyes of different colors. If a single folded ear, a particular stripe or an unusual body shape is essential, ask a coding AI to follow [AGENTS.md](../AGENTS.md) and edit only [pet.js](../pet.js) in a copy. Review that file before running it, as it contains executable code.

## For an assistant that edits code

For a single folded ear, unusual stripes, or a bird instead of a mammal, work in a project copy. Keep the original `pet.js`. Attach the photos, any captions, and the last preview with this request.

```text
Read AGENTS.md and pet.js in this Deskling copy. Edit only pet.js. Keep the app name and interactions. Do not embed, store, upload or forward the photos.

Use the photo labels to match views. Use an unmirrored straight-on face as the left/right reference, viewer’s left is negative X. Measure ear height, eye spacing, muzzle and body length in head widths. Pick three identifying features and separate markings from light and occlusion. Check depth and patterns against the side and rear. Use simple forms in unseen areas. Do not mirror one-sided patches.
Build the silhouette and color blocks first. Attach facial features and markings to their moving parts. Preserve gaze, petting, lift, turn, landing and breathing sleep. Match both forehead hit areas to the actual poses.
Open index.html locally and select the first pet. Compare front, both sides and back, then check the 200 px preview, lift and nap. Correct clipping, detached parts and reversed patches. Report what changed, what you inferred, what you verified and how to refine it. If you cannot edit files, return a complete replacement pet.js.
```

[Four-view trial with synthetic references](coco.md) · [Home](../README.md)

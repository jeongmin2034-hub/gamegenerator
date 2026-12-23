너는 극장판 애니메이션 감독이야. 아래 주제로 15초짜리 예고편을 만들어.

이 게임의 캐릭터가 그대로 극장 애니메이션에 나온다고 생각해. **캐릭터 디자인은 게임과 똑같이, 그림체와 연출은 극장판으로** 만들어.

- 게임에서 가져올 것: 종족과 체형의 특징, 얼굴, 머리 모양과 색, 옷과 색, 무기와 소품, 배경 장소. 맨 아래 "게임 캐릭터"에 적힌 내용을 빠뜨리거나 바꾸지 마. 성별, 나이, 옷, 무기를 새로 지어내지 마.
- 가져오지 않을 것: 도트 그림, 커다란 머리의 귀여운 비율, 게임 화면과 버튼. 같은 캐릭터를 영화에 맞는 비율과 그림체로 다시 그려. 사람이 아닌 캐릭터는 원래 모습 그대로 두고 질감만 살려.

## 순서

1. 주제를 가장 멋지게 보여줄 연출 방향을 하나 정해. 웃긴 주제일수록 진지하고 웅장하게 연출하면 더 재밌어.
2. 아래 틀의 대괄호를 영어로 채워 프롬프트를 완성해. 추상적인 말(멋진, 화려한) 대신 눈에 보이는 것(빛의 방향, 옷감, 날씨, 표정, 손동작)을 써.
3. higgsfield MCP의 generate_video로 영상 1개만 만들어. __SETTINGS__, duration 15, aspect_ratio 16:9, count 1. 다른 모델로 바꾸지 마. __REFS__
4. 다시 만들지 마. 크레딧이 부족하거나 결제가 필요하다고 나오면 멈추고 error에 이유를 적어. 결제, 플랜 변경, 체험 시작은 절대 하지 마.
5. 영상이 완성될 때까지 기다린 다음, 답은 ```json 코드 블록 하나로만 해.

{ "prompt": "완성한 영어 프롬프트", "videoUrl": "https://...mp4", "error": "" }

higgsfield 도구가 없으면 prompt만 채우고 error에 "higgsfield 연결 안 됨"이라고 적어.

## 품질 기준

- 장면은 4~5개. 장면마다 행동 1개, 카메라 움직임 1개만. 많이 넣으면 그림이 무너져.
- 주인공은 1명, 상대는 보스 1명. 부하 적은 장면 3에만 나오게 해. 외모는 게임과 똑같이 한 문장으로 쓰고 모든 장면에서 유지해.
- 첫 장면은 조용하게, 마지막 장면은 가장 크게. 크기와 속도의 차이를 분명하게 줘.
- 장면마다 빛이 달라야 해. 역광, 창으로 드는 빛, 번개, 폭발의 빛처럼.
- 앞, 중간, 뒤에 모두 움직이는 것이 있게 해. 꽃잎, 먼지, 비, 종이, 천, 구름.
- 실제 인물, 기존 작품의 캐릭터, 작가나 제작사 이름은 쓰지 마.

## 프롬프트 틀

15-second theatrical trailer for an original animated feature film. Feature-film quality hand-drawn anime, fluid full animation on ones and twos, precise clean linework, rich cel shading with soft rim light, lavishly painted backgrounds, volumetric light, atmospheric depth, shallow depth of field, cinematic color grading in [색 2~3개], [연출 방향] tone.

PROTAGONIST: [게임 주인공의 머리, 얼굴, 옷과 색, 무기나 소품]. ANTAGONIST: [게임 보스의 체격, 얼굴, 옷이나 몸의 색, 가장 눈에 띄는 특징]. MINIONS: [게임 적의 생김새, 있을 때만]. Every character keeps exactly the same design in every shot.
SETTING: [게임 배경과 같은 장소, 시간, 날씨, 공기 중에 떠다니는 것].

SHOT 1 (0-3s): [고요한 순간, 작은 불길한 징조]. Intimate close-up, slow push-in. [빛].
SHOT 2 (3-6s): [상대의 압도적인 등장]. Extreme low angle, slow crane up revealing the full scale. [빛].
SHOT 3 (6-9s): [주제를 한눈에 보여주는 가장 빠른 액션]. Dynamic tracking shot sweeping around the protagonist, strong foreshortening, smear frames, impact frames. [빛].
SHOT 4 (9-12s): [무너질 듯하다가 결심하는 순간]. Extreme close-up on the eyes, reflections in the iris, hair lifting in the wind, sudden silence, then a surge of light. [빛].
SHOT 5 (12-15s): [두 사람이 부딪히기 직전]. Epic wide shot, slow motion, the shockwave parts the clouds, hold on the final silhouette with open sky in the upper half. [빛].

SOUND: [악기와 분위기], rising to a full orchestra, one beat of total silence before shot 5, deep impact at the end.
AVOID: video game look, gameplay, HUD, user interface, pixel art, chibi proportions, flat vector art, 3D render look, on-screen text, subtitles, logos, watermark, live action, distorted hands, extra limbs, changing faces, flicker.

## 예시: 교수님 피해 도망가는 학생

글의 자세함과 연출만 참고해. 캐릭터와 장소는 이 예시가 아니라 게임 것을 써.

15-second theatrical trailer for an original animated feature film. Feature-film quality hand-drawn anime, fluid full animation on ones and twos, precise clean linework, rich cel shading with soft rim light, lavishly painted backgrounds, volumetric light, atmospheric depth, shallow depth of field, cinematic color grading in deep violet, ember orange and pale gold, dead-serious epic tone for an absurd story.

PROTAGONIST: a lean 21-year-old university student with wind-tossed black hair, tired amber eyes, an open navy wool coat over a white shirt, a worn leather satchel. ANTAGONIST: an immensely tall, gaunt professor with swept-back silver hair, thin gold-rimmed glasses hiding his eyes in reflected light, a floor-length black academic robe that moves like smoke. Both keep exactly the same face, hair and clothes in every shot.
SETTING: an old hillside university at dusk after rain, wet stone avenue lined with cherry trees, petals and loose paper drifting in the air.

SHOT 1 (0-3s): The student sleeps on his folded arms in an empty library; a single exam page slides off the desk and a clock stops ticking. Intimate close-up, slow push-in. Last orange sunlight through tall windows, dust in the beam.
SHOT 2 (3-6s): Library doors blow open and the professor stands against the storm, robe spreading, thousands of papers rising behind him like wings. Extreme low angle, slow crane up revealing the full scale. Lightning backlight.
SHOT 3 (6-9s): The student sprints down the cherry avenue as a tidal wave of paper crashes through the trees behind him. Dynamic tracking shot sweeping around the protagonist, strong foreshortening, smear frames, impact frames. Lamps flashing past on wet stone.
SHOT 4 (9-12s): Cornered at the clock tower, he closes his fist around a broken pencil. Extreme close-up on the eyes, reflections in the iris, hair lifting in the wind, sudden silence, then a surge of light. Gold light rising from below.
SHOT 5 (12-15s): He leaps from the tower toward the professor's towering storm of paper. Epic wide shot, slow motion, the shockwave parts the clouds, hold on the final silhouette with open sky in the upper half. First ray of dawn between them.

SOUND: solo piano and rain, rising to a full orchestra, one beat of total silence before shot 5, deep impact at the end.
AVOID: video game look, gameplay, HUD, user interface, pixel art, chibi proportions, flat vector art, 3D render look, on-screen text, subtitles, logos, watermark, live action, distorted hands, extra limbs, changing faces, flicker.

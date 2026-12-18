# Wheel Rush

**GitHub url:** https://github.com/gercio6969/wheel-rush
**Student Name:** Gerard Modlewski
**Target Group:** casual players aged 12–50 who want a quick game for short breaks, e.g. on the bus or between classes

**Short description:** The player drives a car on a three-lane road viewed from above and has to avoid obstacles: other cars and traffic cones. The road scrolls continuously and the car gets faster the longer the player survives. Points are earned for every second of driving. The game ends when the player hits an obstacle, and a new ride can be started with one tap. The rules are deliberately simple so that anyone can start playing without instructions.

**Unique element:** Instead of tapping buttons or tilting the device, the player steers by **rotating the phone like a real steering wheel**. The game reads the direction of gravity in the plane of the screen and treats the position from the start of each ride as "straight", so it works however the player holds the device.

**UI description:** Simple, colourful 2D graphics drawn on an HTML5 canvas, with a top-down view of the road. Steering uses the device's rotation, and touch is used only to start and restart the game. The screen shows the current score and the player's best score. The layout adapts to the screen size and works on two device types, **phone and tablet**: road, lanes and cars scale to the screen.

**Device capabilities used:** accelerometer / gravity sensor (steering-wheel rotation), touch screen (start, restart, entering a name).

**Progression:** The game has no separate levels. It gets harder continuously: speed and traffic increase the longer the ride lasts. The player keeps playing to beat their own best score, which is stored on the device, and to get onto the **global top-10 leaderboard** stored in the cloud (**Supabase** database).

**Technology:** JavaScript, HTML5 Canvas, Progressive Web App, Supabase.

**Team:** single-person project.

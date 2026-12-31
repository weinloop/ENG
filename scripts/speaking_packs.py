"""Hand-written daily speaking packs for the dated vocabulary groups."""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SCHEDULE = ROOT / "site" / "content" / "schedule.json"
OUT = ROOT / "site" / "content" / "speaking.json"

PACKS = {
    "2026-12-31": {
        "sentences": [
            "They had to hitchhike after the last bus left.",
            "The coded warning did not bewilder the night guard.",
            "Do not offer a pathetic excuse for the delay.",
            "Please inject the sample only when the nurse is ready.",
            "Malice can depress a team faster than a modest mistake.",
        ],
        "passage": "Two students had to hitchhike into town after the last bus left. The dark road did not bewilder them. A pathetic delay made the driver depress the horn. A nurse had to inject the sample. The barren yard looked modest. A bird began to glide over the gate. The wait felt miserable, yet no one acted with malice.",
    },
    "2026-12-30": {
        "sentences": [
            "We should set out before the morning chaos starts.",
            "Who has the authority to elevate this request?",
            "The audit found a monetary gap, and the team may be liable.",
            "Please wrap the files and send them in time.",
            "They asked for a ransom, and I said no.",
        ],
        "passage": "We set out early to avoid the chaos at the office. The manager had the authority to elevate the case, but she said we were still liable for the delay. The audit showed a real monetary loss. Please wrap the files and send them in time. Do not agree to pay any ransom.",
    },
    "2026-12-29": {
        "sentences": [
            "The bulk of the payment came in small denominations.",
            "Honesty is a cardinal rule, and this room is ideal for the talk.",
            "We need to recruit two people who aspire to lead.",
            "Stay on good terms with someone before you bargain.",
            "If you come upon a delay, tell me what will bring about a fix.",
        ],
        "passage": "The bulk of the cash was in a small denomination, so I had to bargain. Honesty is a cardinal rule, and this room is ideal. We still need to recruit two people who aspire to lead. Stay on good terms with someone before you ask. If you come upon a problem, tell me what will bring about a fix.",
    },
    "2026-12-28": {
        "sentences": [
            "The staff moved the boxes from the warehouse before noon.",
            "A refugee family asked the office for a safe place to stay.",
            "The economic news was bad, so we had to withdraw the offer.",
            "Do not treat that perfume as a substitute for a real plan.",
            "She said no outright, and her hands began to quiver.",
        ],
        "passage": "The staff left the warehouse after the economic news came in. A refugee family asked for help, and we could not withdraw that request. The old doctrine said a substitute was enough, but I refused outright. She did not want perfume on the desk. Her voice began to quiver, so I asked her to sit down and speak slowly.",
    },
    "2026-12-27": {
        "sentences": [
            "We need to revive the old web service before Monday.",
            "A Christian shelter asked us to check the water for any microbe.",
            "Keep the note chaste and clear, with no extra drama.",
            "This tool should complement the team, not replace it.",
            "Do not let discord devour the meeting or pervade the office.",
        ],
        "passage": "We tried to revive the web service after a Christian volunteer reported a microbe risk. Keep the message chaste and short. The new tool should complement the old one. If discord begins to devour the meeting, stop. Do not let that mood pervade the office. We still have a series of fixes to finish today.",
    },
    "2026-12-26": {
        "sentences": [
            "The forecast says rain, so check the astronomy club plan.",
            "This login is only a proxy, not the real account.",
            "The appliance manual is opaque, and I will not hide my disdain.",
            "Do not set on someone because of one misdeed.",
            "Synchronize the clocks, or we will miss the opportunity.",
        ],
        "passage": "The forecast is poor, so the astronomy trip may wait. This card is only a proxy. The appliance guide is opaque, and I will not hide my disdain. One misdeed is not a reason to set on someone. Please synchronize the clocks now. If we wait, we may lose the opportunity to fix this today.",
    },
    "2026-12-25": {
        "sentences": [
            "This training is mandatory, even if the morning feels dreary.",
            "Keep the pesticide away from the shelter door.",
            "Do not brood over one failed delivery.",
            "The faculty asked us to get somewhere before Friday.",
            "Please deliver the shell of the report, then add the details.",
        ],
        "passage": "The safety talk is mandatory, even on a dreary morning. Keep the pesticide in the locked room, not by the shelter. Do not brood over yesterday. The faculty wants us to get somewhere before Friday. Please deliver the first shell of the report today. We found no corpse in that old story, only a warning to check the facts.",
    },
    "2026-12-24": {
        "sentences": [
            "There is a tinge of rain, so take the longer excursion.",
            "I would not bet the precious hour on an untested plan.",
            "Bring some zeal, but do not try to specialize too soon.",
            "One late truck can set something back by a day.",
            "The corps stopped at the ridge after the assault warning.",
        ],
        "passage": "There is a tinge of cold, so pack well for the excursion. I would not bet a precious hour on a guess. Bring zeal, and specialize after the basics are clear. A late start can set something back by a day. The corps waited on the ridge until the assault warning was lifted.",
    },
    "2026-12-23": {
        "sentences": [
            "Do not fling the papers; put them down.",
            "Please bolt the door before you leave.",
            "If the plan begins to degenerate, tell me.",
            "Take your mackintosh; the wind has a real stroke of cold.",
            "We need to differentiate a naive guess from a fact before the turmoil grows.",
        ],
        "passage": "Do not fling the keys across the desk. Please bolt the side door. If the service starts to degenerate, call me. Take your mackintosh, because the wind has a sharp stroke. We must differentiate a naive hope from a real test. Two bikes may collide on that wet corner. Swallow the rush, and do not add to the turmoil.",
    },
    "2026-12-22": {
        "sentences": [
            "Do not get hysterical; we can check the numbers.",
            "High consumption will come to nothing if the meter is wrong.",
            "I had to say to myself that we should persist.",
            "A corrupt tract of land is not worth a shortcut.",
            "The famine report is grim, and the night shift needs a cane for the icy step.",
        ],
        "passage": "Do not get hysterical over the first number. High consumption will come to nothing if the meter is wrong. I had to say to myself that we should persist. A corrupt tract of the road is closed. The famine report is serious. The night shift left a cane by the door. We can finish this calmly.",
    },
    "2026-12-21": {
        "sentences": [
            "The junior engineer called the agency about the crash.",
            "Please look round before the toddler comes in.",
            "Do not let one conjunction make the note ponderous.",
            "The ecology report is short; the bookkeeper can check it.",
            "If the old drive may explode, stop and unplug it.",
        ],
        "passage": "The junior engineer called the agency after the crash. Please look round the room before the toddler comes in. Do not let one conjunction make the sentence ponderous. The ecology note is ready, and the bookkeeper can check the cost. If a battery may explode, stop the test. We will write a short report and send it before lunch.",
    },
    "2026-12-20": {
        "sentences": [
            "The council asked us to keep the budget slim.",
            "Please divert the request if the variable is unclear.",
            "Assign one constituent to each realm of the work.",
            "Can you illuminate the risk without adding peril?",
            "A slim plan is better than a vague one.",
        ],
        "passage": "The council asked us to keep the plan slim. Please divert any request that has an unclear variable. Assign one constituent to each realm of the work. Can you illuminate the risk without adding peril? We do not need a long speech. A short, clear note will help the team start on time and finish the first check today.",
    },
    "2026-12-19": {
        "sentences": [
            "The tyre may puncture if we spin the wheel too fast.",
            "Please help the elderly man at the junction.",
            "This cleaner is potent, so keep it away from the jungle path.",
            "We can start, provided the risk is not imminent.",
            "If you feel doubtful, stand by someone and ask.",
        ],
        "passage": "The tyre may puncture if we spin it on that stone. Please help the elderly man at the junction. This spray is potent, so keep it off the jungle path. We can leave, provided the storm is not imminent. If you feel doubtful, stand by someone and ask one clear question. Then we can decide and go.",
    },
    "2026-12-18": {
        "sentences": [
            "Let me console her before the meeting.",
            "This is the time to rise to the occasion.",
            "Do not skip the grid check if you start to perspire.",
            "Put a bandage on the cut, and do not let antagonism grow.",
            "A short break can make up for the delay, then make up with someone.",
        ],
        "passage": "Let me console her before we start. This is the hour to rise to the occasion. Do not skip the grid check, even if you perspire. Put a bandage on the cut. Do not let antagonism grow. Ask an associate to make up for the delay. Then call him and make up with someone today.",
    },
    "2026-12-17": {
        "sentences": [
            "Do not segregate the new staff in that dingy room.",
            "Please distill the note until a child could follow it.",
            "The quaint cafe is a haven if you stay conscious of the time.",
            "A lax check can offend the client.",
            "If the machine begins to give something off, open the window.",
        ],
        "passage": "Do not segregate the new staff in that dingy room. Please distill the note until it is clear. The quaint cafe can be a haven, if you stay conscious of the time. A lax check may offend the client. Bless the team for staying late. If the heater begins to give something off, call me.",
    },
    "2026-12-16": {
        "sentences": [
            "She was elated when the cafe opened on time.",
            "Let's take stock of the routine before we change the pace.",
            "The road has a sharp curve, so slow down.",
            "Do not treat a small shanty with contempt.",
            "Please take something off the list; the day already looks wretched.",
        ],
        "passage": "She was elated when the cafe opened. Let's take stock of the routine before we change the pace. The road has a sharp curve, so slow down. Do not look at a small shanty with contempt. Please take something off the list. The morning already looks wretched, and we still have three calls. A shorter list will help us finish.",
    },
    "2026-12-15": {
        "sentences": [
            "That smell is peculiar; please check the kitchen.",
            "Do not rip the page if you want feedback.",
            "I can make something out, but the ink is smooth and faint.",
            "A flat denial will only exasperate the team.",
            "Stay wary of a free beverage, and as for the rest, ask me.",
        ],
        "passage": "That smell is peculiar, so please check the kitchen. Do not rip the page if you want feedback. I can make something out, though the ink is smooth and faint. A flat denial will exasperate the team. Stay wary of any free beverage. As for the rest, ask me before you throw it away.",
    },
    "2026-12-14": {
        "sentences": [
            "The room has a semblance of order, so notify the magistrate.",
            "This tool can transform the mesh if we hatch the plan today.",
            "Show some determination, even if the yard may swamp.",
            "Do not bribe anyone for a faster answer.",
            "A blunt reply is better than a vague one.",
        ],
        "passage": "The office has a semblance of order again. Please notify the magistrate before noon. This change can transform the mesh, if we hatch the plan today. Show determination, even if rain may swamp the yard. Do not bribe anyone for a faster stamp. A blunt answer is kinder than a long delay. Then we can close the file.",
    },
    "2026-12-13": {
        "sentences": [
            "On no account send a farewell before the file is closed.",
            "The jagged edge can entangle the cable.",
            "Ask the technician not to discriminate between the two tickets.",
            "For convenience, meet at the old plantation gate.",
            "If a car may swerve, do not tamper with the warning sign.",
        ],
        "passage": "On no account send a farewell before the work is done. The jagged edge can entangle the cable. Ask the technician not to discriminate between the two tickets. For convenience, meet at the plantation gate. If a bike may swerve there, slow down. Do not tamper with the lock. A short call is enough, and then we can leave.",
    },
    "2026-12-12": {
        "sentences": [
            "Please keep the desk sanitary before the phonetic drill.",
            "The organ music was a relief after the long morning.",
            "We need purity in the sample, not a pretty petal on the tray.",
            "Say thank you with real gratitude.",
            "If you limp, sit down; we can extinguish the lamp and proceed.",
        ],
        "passage": "Please keep the desk sanitary before the phonetic drill. The organ music was a relief after a noisy morning. We need purity in the sample. Do not leave a petal on the tray. Say thank you with real gratitude. If you limp, sit down. Then extinguish the lamp and proceed to the next room. The check will not take long.",
    },
    "2026-12-11": {
        "sentences": [
            "A democracy needs people who will readily speak.",
            "The rural lunch was delectable, even in extreme heat.",
            "Please extract the herd from the lower field.",
            "Do not treat trauma as a small detail.",
            "If doubt begins to set in, name the latent risk.",
        ],
        "passage": "A democracy needs people who will readily speak. The rural lunch was delectable, even in extreme heat. Please extract the herd from the lower field before dusk. Do not treat trauma as a small detail. If worry begins to set in, name the latent risk and ask for help. We can finish the note today and send it before dark.",
    },
    "2026-12-10": {
        "sentences": [
            "The indigenous trail is closed, so ask parliament for the new map.",
            "Do not chase prestige with an amateur repair.",
            "If the talk will get nowhere, stop.",
            "Please check the thermometer before the room can saturate.",
            "There is nowhere safe to stand during the attack drill.",
        ],
        "passage": "The indigenous trail is closed today. Ask parliament for the new map, and do not chase prestige with an amateur repair. If the talk will get nowhere, stop and write the facts. Please check the thermometer before steam can saturate the room. There is nowhere safe to stand during the attack drill. Wait for the all clear.",
    },
    "2026-12-09": {
        "sentences": [
            "A long delay can impair the beneficial work.",
            "This odyssey is at its best when the plan stays simple.",
            "Do not be vain about a first draft.",
            "The new rule will cut across every team.",
            "Keep cocaine out of this talk; we need a rescue, not a wreck.",
        ],
        "passage": "A long delay can impair the beneficial work. This odyssey is at its best when the plan stays simple. Do not be vain about a first draft. The new rule will cut across every team. Keep cocaine out of the safety talk. We need a rescue, not a wreck. Write the fluid steps down before lunch.",
    },
    "2026-12-08": {
        "sentences": [
            "Hold your ground if the request is not fair.",
            "The physiological check is short; please proclaim the result.",
            "Make the most of the quiet hour.",
            "The norm is to list every applicant in the inventory.",
            "Do not use an archaic form if it will devastate the meaning.",
        ],
        "passage": "Hold your ground if the request is not fair. The physiological check is short, so please proclaim the result. Make the most of the quiet hour. The norm is to list every applicant in the inventory. Do not use an archaic form if it will devastate the meaning. Rest the thigh, then close the file today.",
    },
    "2026-12-07": {
        "sentences": [
            "The agreement was tacit, so please concentrate.",
            "If the tool fails, fall back on the checklist.",
            "This bag is porous; do not use it to neutralize the spill.",
            "Write your initial on the first page.",
            "Come on, bring the shovel; the wet patch is conspicuous.",
        ],
        "passage": "The agreement was tacit, so please concentrate. If the tool fails, fall back on the checklist. This bag is porous, so do not use it to neutralize the spill. Write your initial on the first page. Come on, bring the shovel. The wet patch is conspicuous, and an expedient fix will not last.",
    },
    "2026-12-06": {
        "sentences": [
            "Do not find fault with the first draft.",
            "A swarm of calls can make anyone indignant.",
            "Give her a day to get over the news.",
            "The splendid trend is to bring a towel and start on time.",
            "The architect and the entrepreneur both want unconditional access.",
        ],
        "passage": "Do not find fault with the first draft. A swarm of calls can make anyone indignant. Give her a day to get over the news. The splendid trend this week is to bring a towel and start on time. The architect and the entrepreneur both want unconditional access. Tell them the room opens at nine. Then we can begin.",
    },
    "2026-12-05": {
        "sentences": [
            "We left at dawn, when birds abound near the river.",
            "Do not hawk the plan before the facts outweigh the hope.",
            "That odor means we should open a window.",
            "A sudden bang made everyone look up.",
            "The thesis is on the sheet; do not contradict the barometer.",
        ],
        "passage": "We left at dawn, when birds abound near the river. Do not hawk the plan before the facts outweigh the hope. That odor means we should open a window. A sudden bang made everyone look up. The thesis is on the sheet. Do not contradict the barometer if the glass is falling. Pack a coat, and leave before the rain.",
    },
    "2026-12-04": {
        "sentences": [
            "The note was harsh, but the tone can stay humble.",
            "Please evacuate the room if you are not versed in the drill.",
            "That comment was uncalled-for.",
            "Take a minute to orientate yourself.",
            "Bring a paddle, call your kin, and do not alter the antibiotic dose.",
        ],
        "passage": "The note was harsh, but the reply can stay humble. Please evacuate the room if you are not versed in the drill. That joke was uncalled-for. Take a minute to orientate yourself. Bring a paddle, call your kin, and do not alter the antibiotic dose. We will meet by the gate and walk back together.",
    },
    "2026-12-03": {
        "sentences": [
            "There is no hard and fast rule for every case.",
            "The fellowship meets at six.",
            "Please unify the notes so the idea can radiate.",
            "The problem is complex, and the climax comes late.",
            "Do not treat a sacred threshold as a trifle.",
        ],
        "passage": "There is no hard and fast rule for every case. The fellowship meets at six. Please unify the notes so the idea can radiate. The problem is complex, and the climax comes late. Do not treat a sacred threshold as a trifle. A molecule is small, but the habit is not. Say the plan once, slowly, and then begin.",
    },
    "2026-12-02": {
        "sentences": [
            "Please bring back the folder after the transmission.",
            "The talk is on the air, so do not bend the facts.",
            "A small gesture can take someone out of a bad mood.",
            "We need the resource, and the motto should stay short.",
            "Do not mar the canvas; affirm the prospect and name any casualty.",
        ],
        "passage": "Please bring back the folder after the transmission. The talk is on the air, so do not bend the facts. A small gesture can take someone out of a bad mood. We need the resource, and the motto should stay short. Do not mar the canvas. Affirm the prospect, and name any casualty.",
    },
    "2026-11-30": {
        "sentences": [
            "A magnanimous reply is better than a grim one.",
            "Please report the leak and keep the coverage orderly.",
            "The quarry road is closed.",
            "Do not be obstinate if the plan needs a change.",
            "A raid drill is not a reason to bother the night staff.",
        ],
        "passage": "A magnanimous reply is better than a grim one. Please report the leak and keep the coverage orderly. The quarry road is closed. Do not be obstinate if the plan needs a change. A raid drill is not a reason to bother the night staff. Bring a crisp note, say the facts, and let people work.",
    },
    "2026-11-29": {
        "sentences": [
            "The bulb began to hum and flutter.",
            "Please dial the artery road number, not the old line.",
            "Do not talk as if doom is already here.",
            "The maritime cape is closed to small boats.",
            "This ongoing delay should not persecute the whole team.",
        ],
        "passage": "The bulb began to hum and flutter. Please dial the artery road number, not the old line. Do not talk as if doom is already here. The maritime cape is closed to small boats today. This ongoing delay should not persecute the whole team. Write the facts, send them once, and wait for a clear reply before you call again.",
    },
    "2026-11-28": {
        "sentences": [
            "The delinquency notice needs a prompt reply.",
            "Do not squeeze the schedule; we can undertake the check tomorrow.",
            "An erratic possession list will not help.",
            "I contend that the metaphor is unclear.",
            "Pack the parachute only if the horizon stays clear.",
        ],
        "passage": "The delinquency notice needs a prompt reply. Do not squeeze the schedule. We can undertake the check tomorrow. An erratic possession list will not help. I contend that the metaphor is unclear, so use a plain word. Pack the parachute only if the horizon stays clear. Then call me, and we can close the file.",
    },
    "2026-11-27": {
        "sentences": [
            "A parasite can inhabit the old pipe.",
            "The payment is overdue, so drop the pessimism and ask.",
            "Please omit any opinion you cannot support.",
            "The pilot asked us to say the answer in one sentence.",
            "Keep faith, and meet me at the port.",
        ],
        "passage": "A parasite can inhabit the old pipe, so check it today. The payment is overdue. Drop the pessimism and ask for the date. Please omit any opinion you cannot support. The pilot asked us to say the answer in one sentence. Keep faith, and meet me at the port before six. A short plan is enough for this evening.",
    },
    "2026-11-26": {
        "sentences": [
            "The talks will culminate on Friday.",
            "Do not blast the news before we check it.",
            "A friend should not betray a confidence.",
            "The sociology note is short; say it to my face.",
            "Read the prospectus, ask about the protein and the annuity, and stand by something you promised.",
        ],
        "passage": "The talks will culminate on Friday. Do not blast the news before we check it. A friend should not betray a confidence. The sociology note is short, so say the problem to my face. Read the prospectus, ask about the protein and the annuity, and stand by something you promised. A clear memory can evoke the missing detail.",
    },
    "2026-11-25": {
        "sentences": [
            "Do not give in to the temptation to hide a petty error.",
            "The court may convict only on a clear record.",
            "The gross title is wrong; please correct it.",
            "If a question arises, keep the harmony of the meeting.",
            "Take the ferry, and hand something down only after you check it.",
        ],
        "passage": "Do not give in to the temptation to hide a petty error. The court may convict only on a clear record. The gross title is wrong, so please correct it. If a question arises, keep the harmony of the meeting. Take the ferry, and hand something down only after you check it. Upbringing is not the issue.",
    },
    "2026-11-24": {
        "sentences": [
            "A cunning shortcut is not worth the risk.",
            "Please check in when you arrive.",
            "The dramatic change was a triumph for the team.",
            "We can mitigate the delay if we start on time.",
            "The reign of that old rule is over; wear a coat if it is 50 Fahrenheit.",
        ],
        "passage": "A cunning shortcut is not worth the risk. Please check in when you arrive. The dramatic change was a triumph. We can mitigate the delay if we start on time. The reign of that old rule is over. Wear a coat if it is 50 Fahrenheit. A painstaking check is still right, even if a flake of snow falls.",
    },
    "2026-11-23": {
        "sentences": [
            "Please do not disrupt the test.",
            "A bacterium can shrink the safe window.",
            "Clean the lens before you look.",
            "The spokesman asked us to stoop and check the strait path.",
            "Meet me on the platform, not in the mall, if you feel like an addict for news.",
        ],
        "passage": "Please do not disrupt the test. A bacterium can shrink the safe window, so wash first. Clean the lens before you look. The spokesman asked us to stoop and check the strait path. Meet me on the platform, not in the mall. If you feel like an addict for every update, put the phone down and finish one task.",
    },
    "2026-11-22": {
        "sentences": [
            "Please bind the papers before you leave.",
            "The pigment is prevalent on the old flask.",
            "Ask your predecessor where the files are.",
            "Do not suppress a useful focus.",
            "Pour the water slowly; if worry comes over someone, stop and dispose of the waste.",
        ],
        "passage": "Please bind the papers before you leave. The pigment is prevalent on the old flask. Ask your predecessor where the files are. Do not suppress a useful focus. Pour the water slowly. If worry comes over someone, stop and listen. Then dispose of the waste and wash the desk. A calm finish is better than a rushed one.",
    },
    "2026-11-21": {
        "sentences": [
            "We will launch the story on Monday.",
            "Do not single out one person.",
            "The likelihood of delay is high, so check the itinerary.",
            "Put the date on the calendar if a question comes up.",
            "Do not exceed the limit; substantiate the sensitive claim.",
        ],
        "passage": "We will launch the story on Monday. Do not single out one person for a team delay. The likelihood of a late start is high, so check the itinerary. Put the date on the calendar if a question comes up. Do not exceed the limit. Please substantiate the sensitive claim before you send it. A short note is enough.",
    },
    "2026-11-20": {
        "sentences": [
            "Do not goad him; just hold on.",
            "The room should look its best.",
            "If the file vanishes, check the hygiene log.",
            "A renowned guide will meet us.",
            "The bitumen is wet, so get down to business and do not preach at the convention.",
        ],
        "passage": "Do not goad him. Just hold on for one minute. The room should look its best before the guests arrive. If the file vanishes, check the hygiene log. A renowned guide will meet us at the door. The bitumen is wet, so walk slowly. Then get down to business. Do not preach at the convention. Say the plan and start.",
    },
    "2026-11-19": {
        "sentences": [
            "The news will go round quickly, so send a timely note.",
            "Hang on; the policy is still vulnerable.",
            "The glass is translucent, so do not roam past the sack.",
            "Please confine the talk to this circumstance.",
            "Do not go on about something; keep away from the balcony and assert the facts.",
        ],
        "passage": "The news will go round quickly, so send a timely note. Hang on; the policy is still vulnerable. The glass is translucent. Do not roam past the sack. Please confine the talk to this circumstance. Do not go on about something that is closed. Keep away from the balcony, wipe the grease, and assert the facts once.",
    },
    "2026-11-17": {
        "sentences": [
            "Use logic, and do not slap the desk.",
            "A lottery win is not a plan.",
            "Please do not ruffle the papers.",
            "We will embark after the embassy call.",
            "Costs accumulate, so carve out time and keep a constant eye on the armour.",
        ],
        "passage": "Use logic, and do not slap the desk. A lottery win is not a plan. Please do not ruffle the papers. We will embark after the embassy call. Costs accumulate, so carve out time this afternoon. Keep a constant eye on the armour in the hall. Then lock the case and send me a short note.",
    },
    "2026-11-16": {
        "sentences": [
            "Please slice the bread, then initiate the call.",
            "Do not soak the papers.",
            "Her proficiency is clear; ask the spectator to wait.",
            "Put the cork back in the bottle.",
            "A phobia is real, so do not heave the box; check if the milk is sour and keep the nourishment.",
        ],
        "passage": "Please slice the bread, then initiate the call. Do not soak the papers. Her proficiency is clear. Ask the spectator to wait outside. Put the cork back in the bottle. A phobia is real, so do not heave the box alone. Check if the milk is sour, and keep the nourishment for later. Then we can start the meeting.",
    },
    "2026-11-15": {
        "sentences": [
            "The water will evaporate if you leave the cup.",
            "Keep the plan dynamic, even at an incipient stage.",
            "Please hang the pants by the door.",
            "We can redeem the ticket today.",
            "Lay bare the default, do not cast someone aside, and stretch the monarchy talk only if needed.",
        ],
        "passage": "The water will evaporate if you leave the cup. Keep the plan dynamic, even at an incipient stage. Please hang the pants by the door. We can redeem the ticket today. Lay bare the default setting. Do not cast someone aside for one error. Stretch the monarchy talk only if the guest asks. Then return to the work.",
    },
    "2026-11-14": {
        "sentences": [
            "Do not hound the new staff.",
            "We should sow the seed this week.",
            "Please classify the files and board the early train.",
            "Coordinate the check before anyone falls unconscious from the heat.",
            "The bookcase is full; do away with the old rule and devote an hour to the benefit review.",
        ],
        "passage": "Do not hound the new staff. We should sow the seed this week. Please classify the files and board the early train. Coordinate the check before the heat makes anyone unconscious. The bookcase is full. Do away with the old rule, and devote an hour to the benefit review. A clear list will help us finish.",
    },
    "2026-11-13": {
        "sentences": [
            "Do not use a stereotype in the note.",
            "Progress hit a plateau, so contemplate the next step.",
            "Mind the crevice in the step.",
            "The pathos of the story is real.",
            "A cosmopolitan throng can wait; keep a frugal plan and label the specimen.",
        ],
        "passage": "Do not use a stereotype in the note. Progress hit a plateau, so contemplate the next step. Mind the crevice in the step. The pathos of the story is real, so speak gently. A cosmopolitan throng can wait outside. Keep a frugal plan, and label the specimen. The antecedent is in the first line. Read it again.",
    },
    "2026-11-12": {
        "sentences": [
            "The isle ferry leaves at nine.",
            "Please prescribe a rest, not a cannon of emails.",
            "Tell the recipient the mansion door is locked.",
            "The cement is wet.",
            "Do not get frantic; the civic note should stay lucid, and we will not maltreat the old files.",
        ],
        "passage": "The isle ferry leaves at nine. Please prescribe a rest, not a cannon of emails. Tell the recipient the mansion door is locked. The cement is wet, so keep away. Do not get frantic. The civic note should stay lucid. We will not maltreat the old files. Put them in the box, and send me the key.",
    },
    "2026-11-11": {
        "sentences": [
            "The colour will fade if you leave it in the sun.",
            "This file needs scrutiny.",
            "Do not be stubborn after a clear revelation.",
            "Please erect the stand before the mission starts.",
            "The column is structural; wait for the tide, and stay loyal to the plan.",
        ],
        "passage": "The colour will fade if you leave it in the sun. This file needs scrutiny. Do not be stubborn after a clear revelation. Please erect the stand before the mission starts. The column is structural, so do not lean on it. Wait for the tide, and stay loyal to the plan. We can cross when the water drops.",
    },
    "2026-11-10": {
        "sentences": [
            "Please persevere, even if the task feels bound to fail.",
            "A good example can inspire the committee.",
            "Name the factor that is still in the making.",
            "The dome door is critical.",
            "If your throat hurts, pin the note to the board and rest.",
        ],
        "passage": "Please persevere, even if the task feels bound to fail. A good example can inspire the committee. Name the factor that is still in the making. The dome door is critical, so check the lock. If your throat hurts, pin the note to the board and rest. We can finish the last page tomorrow morning.",
    },
    "2026-11-09": {
        "sentences": [
            "The psychiatry clinic opens at ten.",
            "Do not leave the tools inert.",
            "The boxes sprawl across the floor.",
            "Tie the lace before you go.",
            "Do not let melancholy hide the ambition; the river is navigable, and retail must not obstruct the plot.",
        ],
        "passage": "The psychiatry clinic opens at ten. Do not leave the tools inert. The boxes sprawl across the floor, so clear a path. Tie the lace before you go. Do not let melancholy hide the ambition. The river is navigable today. Retail traffic must not obstruct the plot. Walk on the left, and call me when you arrive.",
    },
    "2026-11-08": {
        "sentences": [
            "Follow the guideline, and do not raise a fist.",
            "The aviation desk closes at five.",
            "The ball will bounce on this floor.",
            "Good work can fascinate a new hire.",
            "Do not jumble the files; competition is not a privilege, and a freak delay is not a ceremony.",
        ],
        "passage": "Follow the guideline, and do not raise a fist. The aviation desk closes at five. The ball will bounce on this floor, so put it away. Good work can fascinate a new hire. Do not jumble the files. Competition is not a privilege. A freak delay is not a ceremony. Say the time, and start.",
    },
    "2026-11-07": {
        "sentences": [
            "The sovereign asked for a short report.",
            "Do not frustrate the team with a vacant promise.",
            "A clear goal can spur the work.",
            "This cafe is a last resort if the hall is full.",
            "If you pant on the stairs, stop; do not dub the delay a shock before the summit.",
        ],
        "passage": "The sovereign asked for a report. Do not frustrate the team with a vacant promise. A clear goal can spur the work. This cafe is a last resort if the hall is full. If you pant on the stairs, stop. Do not dub the delay a shock. The summit starts at nine. If rain inundates the path, take the bus.",
    },
    "2026-11-06": {
        "sentences": [
            "The smell is horrible; please open the window.",
            "The salt will dissolve in warm water.",
            "We should ban that shortcut.",
            "This challenge is fair.",
            "Do not tilt the tray; a sufficient dip will do, and a layman can shrug off the rest.",
        ],
        "passage": "The smell is horrible, so open the window. The salt will dissolve in warm water. We should ban that shortcut. This challenge is fair. Do not tilt the tray. A sufficient dip will do. If light will eclipse the screen, move it. Do not abuse the cable. Let the paper float and absorb the spill. A layman can shrug.",
    },
    "2026-10-29": {
        "sentences": [
            "This credit can offset the fee.",
            "Please reassure the client.",
            "Do not hedge; fetch the quota list.",
            "The profile is dense, so open the album.",
            "Keep the original, and do not let the ink gush.",
        ],
        "passage": "This credit can offset the fee. Please reassure the client. Do not hedge. Fetch the quota and check the profile. The album is dense, so keep the original. Do not let the ink gush. If the note is obscure, conceive a clearer line. Name the dimension, the spiral, and the trait. Follow the procedure. The offer is adequate.",
    },
}


def word_count(text: str) -> int:
    import re

    return len(re.findall(r"[A-Za-z0-9']+", text or ""))


def build_payload() -> dict:
    schedule = json.loads(SCHEDULE.read_text())
    packs = []
    for group in schedule["groups"]:
        pack = PACKS[group["date"]]
        passage = pack["passage"]
        count = word_count(passage)
        if not 50 <= count <= 60:
            raise SystemExit(f"{group['date']} passage has {count} words")
        if len(pack["sentences"]) != 5:
            raise SystemExit(f"{group['date']} needs 5 sentences")
        packs.append(
            {
                "date": group["date"],
                "words": group["words"],
                "sentences": pack["sentences"],
                "passage": passage,
                "passageWords": count,
            }
        )
    return {"version": "2026-12-31.1", "packs": packs}


if __name__ == "__main__":
    payload = build_payload()
    OUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n")
    print(f"wrote {len(payload['packs'])} packs")

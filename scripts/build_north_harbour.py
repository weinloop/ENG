#!/usr/bin/env python3
"""Build the North Harbour reading page and its word list."""

from __future__ import annotations

import html
import json
import re
from pathlib import Path

from north_harbour_details import DETAILS

ROOT = Path(__file__).resolve().parents[1]
THEME = ROOT / "words-by-theme.txt"
STORY = ROOT / "stories/north-harbour-year/01-the-road-back-to-north-harbour.md"
WORDS_JSON = ROOT / "site/content/words.json"
OUT_WORDS = ROOT / "site/content/north-harbour.json"
OUT_HTML = ROOT / "site/content/north-harbour.html"
MAP_JS = ROOT / "site/js/pictogram-map.js"

# source, match word, part of speech, definition, example, pictogram icons
ENTRIES = [
    ("situate", "situate", "verb", "to put something in a particular place", "We will situate the desk by the door.", ["building", "pin"]),
    ("hitchhike", "hitchhike", "verb", "to travel by getting free rides in cars", "She could not hitchhike because no cars were coming.", ["car", "person"]),
    ("in time", "in time", "phrase", "early enough, or before it is too late", "She jumped back just in time.", ["clock", "check"]),
    ("set out", "set out", "phrase", "to start a journey", "The long road home was about to set out.", ["person", "path"]),
    ("come upon", "come upon", "phrase", "to find something by chance", "By noon she came upon a junction.", ["person", "search"]),
    ("shelter", "shelter", "noun", "a place that protects people from weather or danger", "Angenla dashed to a stone shelter.", ["house", "rain"]),
    ("excursion", "excursion", "noun", "a short trip, usually for pleasure", "The poster showed a summer excursion.", ["walk", "sun"]),
    ("collide", "collide", "verb", "to hit something while moving", "The two cars did not collide hard.", ["car", "burst"]),
    ("crash", "crash", "noun", "a sudden accident in which vehicles hit something", "At a corner she came upon a crash.", ["car", "warn"]),
    ("look round", "look round", "phrase", "to turn and look around a place", "She looked round the room one last time.", ["person", "eye"]),
    ("divert", "divert", "verb", "to change the direction of a route", "The driver said he would divert to the east road.", ["road", "arrow"]),
    ("peril", "peril", "noun", "serious danger", "The cliff path offered peril with lunch.", ["mountain", "warn"]),
    ("puncture", "puncture", "noun", "a small hole in a tyre", "The shuttle had a puncture and would not come.", ["car", "hole"]),
    ("junction", "junction", "noun", "a place where roads meet", "She came upon a junction with three signs.", ["road", "cross"]),
    ("block", "block", "verb", "to stop a road or path from being used", "The road ahead was blocked by stones.", ["road", "box"]),
    ("haven", "haven", "noun", "a safe or peaceful place", "The small room was a haven for one night.", ["house", "heart"]),
    ("quaint", "quaint", "adjective", "attractive in an old-fashioned way", "The houses were quaint, with blue doors.", ["house", "flower"]),
    ("farewell", "farewell", "noun", "an act of saying goodbye", "They said farewell at the bus door.", ["person", "hand"]),
    ("swerve", "swerve", "verb", "to change direction suddenly", "She had to swerve around a fallen tree.", ["car", "curve"]),
    ("proceed", "proceed", "verb", "to continue or go forward", "She still had to proceed after breakfast.", ["walk", "arrow"]),
    ("nowhere", "nowhere", "adverb", "in or to no place", "One sign pointed nowhere useful at all.", ["map", "cross"]),
    ("odyssey", "odyssey", "noun", "a long journey full of difficulty", "The long road home was her own small odyssey.", ["boat", "path"]),
    ("cut across", "cut across", "phrase", "to go straight across an area", "She had to cut across a wet field.", ["walk", "path"]),
    ("rescue", "rescue", "noun", "the act of saving someone from danger", "The museum showed a parachute from a rescue drill.", ["person", "shield"]),
    ("wreck", "wreck", "noun", "a ship or vehicle that is badly damaged", "She saw a yacht on the rocks, a wreck from the storm.", ["boat", "crack"]),
    ("paddle", "paddle", "verb", "to move a small boat with short poles", "Two children paddled in a circle.", ["boat", "water"]),
    ("orientate oneself", "orientate oneself", "phrase", "to find out where you are and which way to go", "At the top she stopped to orientate herself.", ["person", "map"]),
    ("artery", "artery", "noun", "a main road that carries traffic into a place", "The main road was the artery into the city.", ["road", "city"]),
    ("maritime", "maritime", "adjective", "connected with the sea and ships", "The maritime world was hurt, but it was not dead.", ["boat", "globe"]),
    ("parachute", "parachute", "noun", "a large cloth that lets a person fall slowly from the air", "The museum showed a dusty parachute.", ["cloth", "person"]),
    ("pilot", "pilot", "noun", "a person who flies a plane", "A pilot checked the wing.", ["person", "plane"]),
    ("port", "port", "noun", "a town where ships load and unload", "Send me a message when you reach the port.", ["boat", "building"]),
    ("ferry", "ferry", "noun", "a boat that carries people across water", "A small ferry sat by the bank.", ["boat", "water"]),
    ("check in", "check in", "phrase", "to report your arrival at a hotel or desk", "Angenla checked in and washed her face.", ["person", "document"]),
    ("platform", "platform", "noun", "the raised area beside a railway track", "People stood on the platform and watched the train stop.", ["building", "path"]),
    ("itinerary", "itinerary", "noun", "a plan of a journey", "She wrote a short itinerary on a receipt.", ["document", "map"]),
    ("go round", "go round", "phrase", "to travel around something instead of through it", "We will go round the sea road.", ["road", "cycle"]),
    ("roam", "roam", "verb", "to walk without a fixed plan", "She did not want to roam without a plan.", ["walk", "map"]),
    ("embark", "embark", "verb", "to go onto a ship or plane", "The passengers began to embark.", ["person", "boat"]),
    ("cosmopolitan", "cosmopolitan", "adjective", "including people from many countries", "In a better year this town was cosmopolitan.", ["globe", "group"]),
    ("throng", "throng", "noun", "a large crowd of people", "A throng of people stood near the ticket office.", ["group", "building"]),
    ("navigable", "navigable", "adjective", "deep and wide enough for boats", "The water was high but navigable.", ["boat", "water"]),
    ("obstruct", "obstruct", "verb", "to block a path or make movement difficult", "A cart obstructed the lane.", ["road", "box"]),
    ("aviation", "aviation", "noun", "the activity of flying aircraft", "A sign pointed to the aviation field.", ["plane", "building"]),
    ("resort", "resort", "noun", "a place where people go for holidays", "One sign pointed to a resort.", ["house", "sun"]),
    ("transit", "transit", "noun", "the system of buses or trains in a city", "A transit map showed bus lines that no longer ran.", ["map", "car"]),
    ("go back", "go back", "phrase", "to return to a place", "The next morning Angenla went back to the warehouse.", ["person", "arrow"]),
    ("brake", "brake", "verb", "to slow down or stop a vehicle", "The bus had to brake hard.", ["car", "warn"]),
    ("keep off", "keep off", "phrase", "to stay away from a place", "A painted sign said keep off the bridge.", ["warn", "road"]),
    ("accompany", "accompany", "verb", "to go somewhere with someone", "A woman had come to accompany her father.", ["group", "walk"]),
    ("lodging", "lodging", "noun", "a place to stay for the night", "The woman offered lodging for the night.", ["house", "bed"]),
    ("toll", "toll", "noun", "money paid to use a road or bridge", "One sheet was from the toll road.", ["road", "coin"]),
    ("admission", "admission", "noun", "the money or permission needed to enter a place", "Admission was free that week.", ["door", "coin"]),
    ("check out", "check out", "phrase", "to leave a hotel and pay the bill", "In the morning she did not check out at once.", ["person", "door"]),
    ("freight", "freight", "noun", "goods carried by truck, train, or ship", "Freight trucks stood in a line.", ["box", "car"]),
    ("harbor", "harbor", "noun", "a sheltered place where ships stay", "Angenla walked toward the harbor.", ["boat", "water"]),
    ("intersection", "intersection", "noun", "a place where roads cross", "The bus hit congestion near an intersection.", ["road", "cross"]),
    ("dash", "dash", "verb", "to run quickly", "Angenla dashed to a stone shelter.", ["walk", "bolt"]),
    ("haul", "haul", "verb", "to pull or carry something heavy", "A farmer was trying to haul the cart out of a ditch.", ["person", "box"]),
    ("lane", "lane", "noun", "a narrow road, or one part of a road", "The cart obstructed the lane.", ["road", "car"]),
    ("souvenir", "souvenir", "noun", "something you buy to remember a place", "The gift shop sold one lonely souvenir.", ["gift", "boat"]),
    ("consign", "consign", "verb", "to send goods to a person or place", "She asked the clerk to consign the boxes to the clinic.", ["box", "arrow"]),
    ("tunnel", "tunnel", "noun", "a passage through a hill or under the ground", "She had to pass a tunnel.", ["mountain", "road"]),
    ("courier", "courier", "noun", "a person who delivers messages or packages", "A courier on a bicycle shot past.", ["person", "bag"]),
    ("linger", "linger", "verb", "to stay somewhere longer than needed", "You can linger, the innkeeper said.", ["person", "clock"]),
    ("transfer", "transfer", "verb", "to move people or goods from one place to another", "We will stop at West Bay and transfer you.", ["boat", "arrow"]),
    ("alongside", "alongside", "preposition", "next to the side of something", "They walked alongside the water.", ["walk", "water"]),
    ("vehicle", "vehicle", "noun", "a car, truck, or similar machine for travel", "The vehicle was old, but it ran.", ["car", "box"]),
    ("raft", "raft", "noun", "a flat boat made of wood or other material", "She saw a raft tied to a post.", ["boat", "water"]),
    ("vicinity", "vicinity", "noun", "the area near a place", "She reached a village in the vicinity of the river.", ["house", "map"]),
    ("maiden", "maiden", "adjective", "first of its kind", "This was the steamer's maiden run after the storm.", ["boat", "star"]),
    ("anchor", "anchor", "noun", "a heavy object that keeps a boat in place", "Fishing boats sat at anchor.", ["boat", "lock"]),
    ("rail", "rail", "noun", "a bar that people hold, or a railway track", "She stood by the rail and watched the village.", ["boat", "hand"]),
    ("nautical", "nautical", "adjective", "connected with ships and sailing", "An old man showed her a nautical map.", ["map", "boat"]),
    ("stationary", "stationary", "adjective", "not moving", "One boat was stationary, tied and quiet.", ["boat", "lock"]),
    ("bunk", "bunk", "noun", "a narrow bed on a ship or train", "The cabin had one bunk and one small window.", ["bed", "boat"]),
    ("curb", "curb", "noun", "the raised edge of a road", "A van had hit a curb and lost a box.", ["road", "car"]),
    ("come across sb.(sth.)", "come across", "phrase", "to meet or find someone or something by chance", "On the road they came across a broken cart.", ["person", "search"]),
    ("despatch", "despatch", "verb", "to send something quickly", "Despatch a note with the box.", ["mail", "arrow"]),
    ("verge", "verge", "noun", "the edge of a road", "Priya pulled Angenla to the verge.", ["road", "person"]),
    ("hike", "hike", "noun", "a long walk in the country", "They had planned a hike along the cliffs.", ["walk", "mountain"]),
    ("pedal", "pedal", "verb", "to ride a bicycle", "A boy tried to pedal past the stones.", ["cycle", "person"]),
    ("elsewhere", "elsewhere", "adverb", "in or to another place", "She would have had to sleep elsewhere.", ["map", "arrow"]),
    ("vacation", "vacation", "noun", "a holiday away from home or work", "I was on vacation near the lake.", ["sun", "bag"]),
    ("depart", "depart", "verb", "to leave a place", "No train would depart today.", ["person", "arrow"]),
    ("grope", "grope", "verb", "to search for something with your hands", "One man had to grope for the rail.", ["hand", "search"]),
    ("site", "site", "noun", "a place where something is built or happens", "They passed a building site near the old wall.", ["building", "pin"]),
    ("baggage", "baggage", "noun", "bags and suitcases taken on a journey", "She walked to the edge of town with her baggage.", ["bag", "person"]),
    ("steamer", "steamer", "noun", "a large boat driven by steam", "The steamer waited, old and proud.", ["boat", "smoke"]),
    ("yacht", "yacht", "noun", "a boat used for pleasure or racing", "She saw photos of a yacht race.", ["boat", "star"]),
    ("pull over", "pull over", "phrase", "to stop a vehicle at the side of the road", "A driver had to pull over.", ["car", "road"]),
    ("track", "track", "noun", "a narrow path or rough road", "She found a narrow track behind the station.", ["path", "mountain"]),
    ("leave sb. (sth.) behind", "leave behind", "phrase", "to leave someone or something in a place", "The drought left behind dry fields.", ["person", "arrow"]),
    ("memento", "memento", "noun", "an object kept to remember a person or time", "The sailor kept a box of mementos.", ["gift", "heart"]),
    ("get round sth.", "get round", "phrase", "to find a way past a problem or obstacle", "You have to get round the fallen bridge.", ["road", "cycle"]),
    ("pave", "pave", "verb", "to cover a road or path with stones", "Workers began to pave a broken path.", ["road", "hand"]),
    ("berth", "berth", "noun", "a place where a ship can stay", "You can wait for a berth on the night boat.", ["boat", "bed"]),
    ("precarious", "precarious", "adjective", "not safe or steady", "This bit is precarious. Step to the left.", ["warn", "path"]),
    ("suitcase", "suitcase", "noun", "a case used for carrying clothes on a journey", "She packed one suitcase.", ["bag", "person"]),
    ("get through", "get through", "phrase", "to pass through a place, or to finish a difficult time", "We cannot get through this way.", ["road", "arrow"]),
    ("leave for", "leave for", "phrase", "to start a journey to a place", "A shuttle would leave for the coast at ten.", ["person", "arrow"]),
    ("clear out", "clear out", "phrase", "to empty a place by removing things", "They had to clear out the wet corner.", ["box", "trash"]),
    ("steer", "steer", "verb", "to control the direction of a vehicle or your steps", "She had to steer her feet with care.", ["person", "path"]),
    ("postage", "postage", "noun", "the money paid to send a letter", "Postage was cheap.", ["mail", "coin"]),
    ("go by", "go by", "phrase", "to pass", "She watched fields go by.", ["car", "arrow"]),
    ("helicopter", "helicopter", "noun", "an aircraft with turning blades on top", "She saw a helicopter over the city.", ["plane", "city"]),
    ("trek", "trek", "noun", "a long hard journey on foot", "The long walk had been a trek.", ["walk", "mountain"]),
    ("cast off", "cast off", "phrase", "to untie a boat and leave", "They cast off. The ferry moved slowly.", ["boat", "water"]),
    ("orientate", "orientate", "verb", "to find your position and direction", "She stopped to orientate herself.", ["person", "map"]),
    ("compass", "compass", "noun", "an instrument that shows direction", "She took out a compass.", ["target", "map"]),
    ("laden", "laden", "adjective", "heavily loaded", "His cart was laden with apples.", ["box", "car"]),
    ("proximity", "proximity", "noun", "the state of being near something", "In the proximity of the pier, the wind grew colder.", ["pin", "water"]),
    ("liner", "liner", "noun", "a large passenger ship", "She saw photos of a liner.", ["boat", "group"]),
    ("lounge", "lounge", "noun", "a room where people can sit and wait", "The waiting room was a small lounge.", ["house", "person"]),
    ("stumble", "stumble", "verb", "to hit your foot and almost fall", "Once she stumbled and caught herself on a fence.", ["walk", "warn"]),
    ("overtake", "overtake", "verb", "to pass someone who is moving more slowly", "A runner tried to overtake on the narrow path.", ["walk", "arrow"]),
    ("cart", "cart", "noun", "a vehicle with wheels used for carrying goods", "A man with a cart stood nearby.", ["box", "cycle"]),
    ("adjacent", "adjacent", "adjective", "next to something", "A smaller shed stood adjacent to the bakery.", ["house", "link"]),
    ("fortnight", "fortnight", "noun", "two weeks", "Give me a fortnight.", ["clock", "document"]),
    ("maneuver", "maneuver", "verb", "to move carefully into a position", "She had to maneuver the car close to the wall.", ["car", "curve"]),
    ("occupy", "occupy", "verb", "to fill or take up a space", "Two cars had tried to occupy the same small space.", ["car", "box"]),
    ("handbook", "handbook", "noun", "a small book of instructions or information", "He had a handbook of city walks.", ["book", "map"]),
    ("wander", "wander", "verb", "to walk slowly without a clear plan", "She did not wander far.", ["walk", "path"]),
    ("shuttle", "shuttle", "noun", "a bus or train that travels regularly between two places", "A shuttle would leave for the coast at ten.", ["car", "cycle"]),
    ("escort", "escort", "verb", "to go with someone to protect or guide them", "Helen asked Angenla to escort a nurse.", ["group", "walk"]),
    ("steward", "steward", "noun", "a person who serves passengers on a ship or plane", "A steward showed her to a small cabin.", ["person", "boat"]),
    ("bump", "bump", "verb", "to hit something, or to move with sudden jolts", "The boat began to bump and roll.", ["boat", "wave"]),
    ("deck", "deck", "noun", "the open floor of a ship", "The deck was wet.", ["boat", "path"]),
    ("via", "via", "preposition", "through or by way of a place", "The load had come via the east road.", ["road", "arrow"]),
    ("dispatch", "dispatch", "verb", "to send someone or something somewhere", "We can dispatch two boxes before dark.", ["box", "arrow"]),
    ("be (go) on board", "on board", "phrase", "on a ship, plane, or train", "Angenla went on board.", ["person", "boat"]),
    ("traverse", "traverse", "verb", "to travel across an area", "She had to traverse a long valley.", ["walk", "mountain"]),
    ("reception", "reception", "noun", "the desk where visitors are received", "Helen asked her to visit the new reception desk.", ["building", "person"]),
    ("sightseeing", "sightseeing", "noun", "the activity of visiting interesting places", "They did not do sightseeing.", ["eye", "city"]),
    ("bypass", "bypass", "verb", "to go around a place instead of through it", "A driver had to bypass the old bridge.", ["road", "cycle"]),
    ("amid", "amid", "preposition", "in the middle of", "Amid the noise, she heard a child ask for water.", ["group", "sound"]),
    ("break away (from)", "break away", "phrase", "to suddenly leave a person or group", "One child broke away from his mother.", ["child", "arrow"]),
    ("locomotive", "locomotive", "noun", "the engine that pulls a train", "A locomotive stood still.", ["gear", "path"]),
    ("give way (to sth.)", "give way", "phrase", "to break or collapse under pressure", "The ground gave way.", ["path", "crack"]),
    ("later on", "later on", "phrase", "at a later time", "Later on, the innkeeper said a shuttle would leave.", ["clock", "arrow"]),
    ("at full tilt", "at full tilt", "phrase", "at full speed or with full force", "Rain arrived at full tilt.", ["rain", "bolt"]),
    ("glimpse", "glimpse", "noun", "a quick look", "She caught a glimpse of the sea.", ["eye", "water"]),
    ("jolt", "jolt", "noun", "a sudden rough movement", "She felt the first jolt.", ["boat", "shake"]),
    ("halt", "halt", "verb", "to stop", "The driver had to halt twice.", ["car", "warn"]),
    ("stick around", "stick around", "phrase", "to stay in a place for a while", "Do you want to stick around and watch the boats?", ["person", "clock"]),
    ("oar", "oar", "noun", "a pole used to row a boat", "The boatman used an oar first.", ["boat", "hand"]),
    ("set off", "set off", "phrase", "to start a journey", "They loaded the boxes and set off.", ["person", "path"]),
    ("destination", "destination", "noun", "the place you are travelling to", "North Harbour was her destination.", ["map", "pin"]),
    ("terminal", "terminal", "noun", "a building where journeys by bus, train, or plane begin or end", "They passed a bus terminal.", ["building", "car"]),
    ("schedule", "schedule", "noun", "a plan of times for doing things", "That is the real schedule.", ["clock", "document"]),
    ("look for", "look for", "phrase", "to try to find someone or something", "She looked for another route.", ["person", "search"]),
    ("outlying", "outlying", "adjective", "far from the centre of a town", "A sign pointed to an outlying village.", ["house", "map"]),
    ("stern", "stern", "noun", "the back part of a ship", "She saw the stern of a fishing boat.", ["boat", "arrow"]),
    ("fare", "fare", "noun", "the money paid for a journey", "She paid the fare for the ferry.", ["coin", "boat"]),
    ("moped", "moped", "noun", "a small motorcycle", "A boy on a moped stopped beside her.", ["cycle", "person"]),
    ("exotic", "exotic", "adjective", "unusual and from a distant place", "A boy sold one exotic fruit.", ["food", "globe"]),
    ("look out for sb./sth.", "look out for", "phrase", "to watch carefully for someone or something", "Look out for the loose stones.", ["eye", "warn"]),
    ("homestay", "homestay", "noun", "a stay in a local person's home", "It was a simple homestay.", ["house", "person"]),
    ("adjoin", "adjoin", "verb", "to be next to and joined with something", "The two buildings seemed to adjoin.", ["house", "link"]),
    ("pass sb. (sth.) by", "pass by", "phrase", "to go past someone or something", "The car passed by in a spray of mud.", ["car", "arrow"]),
    ("quest", "quest", "noun", "a long search for something", "Same quest, different shoes.", ["person", "search"]),
    ("slip", "slip", "verb", "to slide by accident", "Stones slipped under her shoes.", ["walk", "warn"]),
    ("come along", "come along", "phrase", "to go with someone", "Then come along. The side street is open.", ["group", "walk"]),
    ("pier", "pier", "noun", "a long structure built out into the water", "A small museum stood near the pier.", ["path", "water"]),
    ("accommodate", "accommodate", "verb", "to have space for people or things", "I cannot accommodate a crowd.", ["boat", "group"]),
    ("hospitality", "hospitality", "noun", "kind treatment of guests", "Her hospitality was quiet and real.", ["house", "heart"]),
    ("arduous", "arduous", "adjective", "needing a lot of effort", "The walk was arduous.", ["walk", "sweat"]),
    ("get away", "get away", "phrase", "to leave a place", "She had tried to get away from that inland town.", ["person", "arrow"]),
    ("obstacle", "obstacle", "noun", "something that blocks the way", "The tree was only the first obstacle.", ["tree", "road"]),
    ("charter", "charter", "noun", "the hire of a boat, plane, or bus", "A card offered a charter boat for fishing.", ["boat", "document"]),
    ("pick sb. up", "pick up", "phrase", "to collect someone in a vehicle", "Elena came to pick her up.", ["car", "person"]),
    ("get off", "get off", "phrase", "to leave a bus, train, or boat", "The nurse got off with a small bag.", ["person", "car"]),
    ("encounter", "encounter", "verb", "to meet someone or something without planning to", "She did not expect to encounter anyone.", ["person", "question"]),
    ("salvage", "salvage", "verb", "to save goods from a wreck or fire", "Men were trying to salvage what they could.", ["boat", "box"]),
    ("stride", "stride", "noun", "a long step", "He came toward her with a quick stride.", ["walk", "arrow"]),
    ("tourism", "tourism", "noun", "the business of providing services for visitors", "Tourism had once filled these streets.", ["globe", "bag"]),
    ("find one's bearings", "find one's bearings", "phrase", "to find out where you are", "Angenla stopped to find her bearings.", ["person", "map"]),
    ("settle (sb.) in", "settle in", "phrase", "to help someone become comfortable in a new place", "We can settle you in the small room upstairs.", ["person", "house"]),
    ("expedition", "expedition", "noun", "an organized journey for a purpose", "She saw an old map from a sea expedition.", ["boat", "map"]),
    ("tug", "tug", "noun", "a small strong boat that pulls larger ships", "A tug moved slowly across the water.", ["boat", "link"]),
    ("congestion", "congestion", "noun", "a situation in which a road is too full to move easily", "The bus hit congestion near an intersection.", ["car", "group"]),
    ("cabin", "cabin", "noun", "a small room on a ship", "A steward showed her to a small cabin.", ["door", "boat"]),
    ("cruise", "cruise", "noun", "a holiday journey by ship", "She saw photos of a cruise ship.", ["boat", "sun"]),
    ("throughout", "throughout", "preposition", "in every part of a period or place", "Throughout the week she had moved from road to river to sea.", ["clock", "path"]),
    ("explore", "explore", "verb", "to travel around a place to learn about it", "She had no time to explore the rooms.", ["person", "search"]),
    ("situated", "situated", "adjective", "located in a particular place", "The office was situated over a bakery.", ["building", "pin"]),
    ("locality", "locality", "noun", "a particular area or neighbourhood", "People in this locality still used the old ferry.", ["house", "map"]),
    ("go through (sth.)", "go through", "phrase", "to examine or deal with something carefully", "She had to go through the morning papers.", ["document", "search"]),
    ("contact", "contact", "verb", "to phone, write to, or visit someone", "Angenla had to contact the ferry office.", ["phone", "person"]),
    ("vessel", "vessel", "noun", "a ship or large boat", "A local boatman offered a ride in a small vessel.", ["boat", "water"]),
    ("entry", "entry", "noun", "the act or right of going into a place", "A sign said no entry.", ["door", "warn"]),
    ("go into", "go into", "phrase", "to enter a place", "Angenla went into the tiny ticket hall.", ["person", "door"]),
    ("in no time", "in no time", "phrase", "very quickly", "The numbers were clean in no time.", ["clock", "bolt"]),
    ("downtown", "downtown", "adverb", "in or to the centre of a city", "Are you going downtown?", ["city", "walk"]),
    ("transport", "transport", "noun", "a system for moving people or goods", "Stories were also a kind of transport.", ["car", "box"]),
    ("brochure", "brochure", "noun", "a thin book that gives information", "An attendant sold her a local brochure.", ["document", "map"]),
    ("ramble", "ramble", "noun", "a long walk for pleasure", "She took a short ramble through the market.", ["walk", "sun"]),
    ("take off", "take off", "phrase", "to leave the ground and begin to fly", "The plane cannot take off.", ["plane", "arrow"]),
    ("stand in line", "stand in line", "phrase", "to wait in a queue", "Angenla stood in line with six other travellers.", ["group", "clock"]),
    ("mishap", "mishap", "noun", "a small accident or piece of bad luck", "A third sheet was a short report of a mishap.", ["car", "warn"]),
    ("deviate", "deviate", "verb", "to leave the usual path or plan", "She did not deviate for long.", ["path", "curve"]),
    ("shamble", "shamble", "verb", "to walk slowly and awkwardly", "A tired man shambled along the pier.", ["old", "walk"]),
    ("end up", "end up", "phrase", "to finally be in a place or situation", "She might end up waiting another night.", ["person", "clock"]),
    ("be all set", "all set", "phrase", "ready to start", "She was all set.", ["person", "check"]),
    ("reverse", "reverse", "verb", "to drive a vehicle backwards", "The driver tried to reverse, then stopped.", ["car", "arrow"]),
    ("atlas", "atlas", "noun", "a book of maps", "She opened an old atlas on the table.", ["book", "map"]),
    ("descend", "descend", "verb", "to go down", "She had to descend slowly.", ["walk", "arrow"]),
    ("get on", "get on", "phrase", "to board a bus, train, or boat", "They got on. The bus moved through the city.", ["person", "car"]),
    ("lose one's bearings", "lose one's bearings", "phrase", "to become unsure of where you are", "Once she almost lost her bearings in a dark lane.", ["person", "question"]),
    ("go with sb. (sth.)", "go with", "phrase", "to accompany someone, or to accept a plan", "I can go with that plan.", ["group", "check"]),
    ("commute", "commute", "verb", "to travel regularly between home and work", "People who commute into the city faced a daily fight.", ["car", "clock"]),
    ("carrier", "carrier", "noun", "a person or company that carries goods", "A carrier from the market pushed a load of bread.", ["person", "box"]),
    ("emigrate", "emigrate", "verb", "to leave your country to live in another", "Some want to emigrate.", ["person", "globe"]),
    ("outskirts", "outskirts", "noun", "the outer parts of a town", "The outskirts were quiet.", ["city", "house"]),
    ("attendant", "attendant", "noun", "a person whose job is to help customers", "An attendant sold her a bottle of water.", ["person", "building"]),
    ("tramp", "tramp", "noun", "a person with no home who walks from place to place", "A tramp sat by a wall with a paper cup.", ["person", "bag"]),
    ("get at sb.(sth.)", "get at", "phrase", "to reach something, often with difficulty", "A man tried to get at a locked box.", ["person", "lock"]),
]


def slug(text: str) -> str:
    return re.sub(r"^-|-$", "", re.sub(r"[^a-z0-9]+", "-", text.lower().replace("'", "")))


def travel_sources() -> list[str]:
    words = []
    start = False
    for line in THEME.read_text(encoding="utf-8").splitlines():
        if line.startswith("06  旅行交通  |"):
            start = True
            continue
        if start:
            if line.startswith("=") and words:
                break
            if not line.strip() or line.startswith("=") or line.startswith("词数") or line.startswith("文章"):
                continue
            words.append(line.strip())
    return words


def published_by_source() -> dict[str, dict]:
    words = json.loads(WORDS_JSON.read_text(encoding="utf-8"))["words"]
    return {item["source"]: item for item in words}


def build_words() -> list[dict]:
    sources = travel_sources()
    by_source = {row[0]: row for row in ENTRIES}
    missing = [source for source in sources if source not in by_source]
    extra = [row[0] for row in ENTRIES if row[0] not in sources]
    if missing or extra or len(ENTRIES) != 217:
        raise SystemExit(f"lexicon mismatch missing={missing} extra={extra} count={len(ENTRIES)}")
    published = published_by_source()
    words = []
    for source in sources:
        _, word, pos, definition, example, _icons = by_source[source]
        existing = published.get(source)
        extra = DETAILS.get(source)
        if not extra:
            raise SystemExit(f"missing detail for {source}")
        words.append(
            {
                "id": existing["id"] if existing else slug(word),
                "word": word,
                "source": source,
                "level": "B2",
                "partOfSpeech": pos,
                "definition": definition,
                "definitionDetail": extra["definitionDetail"],
                "synonyms": extra["synonyms"],
                "antonyms": extra["antonyms"],
                "example": example,
                "exampleMeaning": f"In this sentence, {word} means: {definition}.",
            }
        )
    ids = [item["id"] for item in words]
    if len(ids) != len(set(ids)):
        raise SystemExit("duplicate word ids")
    return words


def story_html() -> str:
    lines = STORY.read_text(encoding="utf-8").replace("**", "").splitlines()
    parts = ['<article class="story reader-story">']
    para: list[str] = []

    def flush() -> None:
        if not para:
            return
        text = " ".join(para).strip()
        para.clear()
        if text.startswith("*") and text.endswith("*") and not text.startswith("**"):
            parts.append(f"<p><em>{html.escape(text[1:-1])}</em></p>")
        else:
            parts.append(f"<p>{html.escape(text)}</p>")

    for line in lines:
        if not line.strip() or line.strip() == "---":
            flush()
            continue
        if line.startswith("# "):
            flush()
            parts.append(f'<h1 class="page-title">{html.escape(line[2:].strip())}</h1>')
            continue
        if line.startswith("## "):
            flush()
            parts.append(f"<h2>{html.escape(line[3:].strip())}</h2>")
            continue
        para.append(line.strip())
    flush()
    parts.append("</article>")
    return "\n".join(parts) + "\n"


def update_pictograms() -> None:
    text = MAP_JS.read_text(encoding="utf-8")
    additions = []
    for source, _word, _pos, _definition, _example, icons in ENTRIES:
        key = json.dumps(source)
        if f"  {source}:" in text or f"  {key}:" in text:
            continue
        additions.append(f"  {key}: {json.dumps(icons)},")
    if not additions:
        return
    if not text.rstrip().endswith("};"):
        raise SystemExit("unexpected pictogram map ending")
    updated = text.rstrip()[:-2] + "\n" + "\n".join(additions) + "\n};\n"
    MAP_JS.write_text(updated, encoding="utf-8")


def main() -> None:
    words = build_words()
    OUT_WORDS.write_text(json.dumps({"version": "2026-12-31.2", "words": words}, indent=2) + "\n", encoding="utf-8")
    OUT_HTML.write_text(story_html(), encoding="utf-8")
    update_pictograms()
    print(f"wrote {len(words)} words")


if __name__ == "__main__":
    main()

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/hero-dark.webp">
    <img src="docs/readme/hero-light.webp" width="832" alt="Kaizen. A little better, every day. Written into a watercolor of misty mountains.">
  </picture>
</p>

<p align="center"><sub>In light mode, it is morning. Switch to dark mode, and the lantern is lit.</sub></p>

# Kaizen

Kaizen is a quiet app for my iPhone.

It holds my journal, my habits, my goals and my time.\
It asks for a few taps and a few words.\
Then it lets me go back to my day.

The word *kaizen* means "change for the better."\
Here it means a small change, made again tomorrow.

## Why I made it

I read books that changed how I think.\
Then I closed them, and most of it faded.

Reading was not enough. I needed a place to practise.\
I wanted that place to be calm, and to keep my words on my own devices.

So I built it.

## Five questions

Each day, Kaizen helps me answer five questions.

1. What am I trying to accomplish this year?
2. What matters most this week?
3. What should I do today?
4. Where is my time really going?
5. Am I making progress, and what can I improve tomorrow?

The year shapes the week. The week shapes the day.\
The day shows what really happened, and that shapes tomorrow.

Every part of the app serves one of these questions.

## A day with Kaizen

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/day-dark.webp">
    <img src="docs/readme/day-light.webp" width="832" alt="Three watercolors: a pine on a still lake for morning, a misty cedar path for day, and a lake at dusk for evening.">
  </picture>
</p>

**Morning.** I open the app. A painting fills the screen, and one quiet sentence appears, word by word, like ink on paper.

**Day.** I see only what today needs: a button to write, my goals and my habits. I tick a habit. I start a timer when I sit down to work.

**Evening.** I write a short reflection and close the day. A goal I did not finish is simply marked "not done," and I can note what got in the way. Then I choose up to three goals for tomorrow.

**Each week,** I look back. Kaizen shows what really happened, and I choose what matters most next.

**Each year,** I set a few goals and watch them move, one small step at a time.

The paintings follow the hour: morning, day and evening each have their own. A new one comes each day.

## What it holds

- **Today:** only the journal button, today's goals and the habits due.
- **Journal:** guided questions for the morning, the middle of the day and the evening, or a blank page.
- **Habits:** a small minimum and a fuller target. On a hard day, the minimum still counts.
- **Goals:** a few goals for the year, and three priorities for the week.
- **Timer:** where my time actually goes, and how much of it went toward each goal.
- **Year:** trips, milestones and deadlines on one calendar.
- **Weekly review:** the week in numbers, a few honest questions, and a plan for the next week.
- **Morning pages:** short affirmations, and notes on habits worth building.

## The ideas beneath it

Four teachers, each with one job.

**Marcus Aurelius** shows me how to meet the day.\
**Stephen Covey** (*The 7 Habits of Highly Effective People*) shows me what deserves my attention.\
**James Clear** (*Atomic Habits*) shows me how small habits grow.\
**Kaizen** shows me how to get a little better, again and again.

And a few promises the app keeps:

- Consistency over perfection.
- It never shames me, and it keeps no score.
- The right thing should be the easy thing. Each daily action takes seconds, with one hand.
- Honest data. Where my time went sits beside where I meant it to go.
- Every reflection ends in one small action.
- Calm and private.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/divider-stone-garden-dark.webp">
    <img src="docs/readme/divider-stone-garden-light.webp" width="832" alt="">
  </picture>
</p>

## How it is made

Everything stays on the phone. Kaizen works offline. It has no accounts, no ads and no tracking.

When I choose, it sends a copy over my own private network to my laptop.\
A small receiver I wrote checks each copy and keeps it. It never writes over an old one.

What it is built from:

- An installable web app built with React, TypeScript and Vite.
- The phone's own database (IndexedDB, through Dexie), with backup and restore.
- A laptop receiver in Python (FastAPI), reachable only through Tailscale, and only by me.
- Tests with Vitest and Playwright on an iPhone-sized screen. Every change goes through a pull request.
- The paintings were made on my own computer with an open image model (Stable Diffusion XL), then retouched to remove the fake signatures the model likes to paint. The words on them are set in Newsreader, the app's own typeface.

Deeper notes: [PHILOSOPHY.md](PHILOSOPHY.md), [ARCHITECTURE.md](ARCHITECTURE.md), [DECISIONS.md](DECISIONS.md).

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/closing-dark.webp">
    <img src="docs/readme/closing-light.webp" width="832" alt="One small step. Then another. Written into a watercolor of an open sliding door onto a garden.">
  </picture>
</p>

<p align="center"><a href="https://jmysterio.github.io/kaizen/">jmysterio.github.io/kaizen</a></p>

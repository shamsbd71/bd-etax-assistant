# After submission

The user, or their practitioner, submits. Then do these four things.

## 1. Collect the files
From Tax Record, for the assessment year:
- [ ] Acknowledgement
- [ ] Tax Certificate
- [ ] Return (IT-11GA with IT-10B and IT-10BB)
- [ ] Payment challan, if tax was paid

Downloading is the user's action. Store the files in one folder per person per year, named with the year. Non-company taxpayers must keep books and documents for 6 years (section 72A).

## 2. Read the submitted return, not the draft
The return can change between the last draft and submission, most often when someone else submits it. Read the downloaded Return and record:
| Line | Submitted | Last draft / documents | Difference |
|---|---|---|---|
| Total income | | | |
| Exempt income (and the category printed) | | | |
| Tax paid | | | |
| Lifestyle expenses (IT-10BB total) | | | |
| Gifts and other receipts | | | |
| Gifts and other outflows | | | |
| Each asset line | | | |
| Liabilities | | | |
| Net wealth | | | |

Tell the user every difference in plain words, with its size and which document it disagrees with. A submitted figure that no document supports goes in the lawyer pack as an open question.

## 3. Record next year's starting point
- Next year's opening net wealth is the submitted net wealth, whatever the documents say. Put it in the data file as `wealth.lastYear` (net wealth, total assets, liabilities); `npm run check` then compares it with the opening figure.
- Note anything bought or received after 30 June: it belongs to next year.
- If spouses both filed, check the gift or loan between them is the same amount in both submitted returns (`npm run check -- mine.json spouse.json`).

## 4. If something is wrong
- A revised return cannot reduce the tax shown, and cannot change or move income, assets, liabilities or expenses without documentary proof (section 175).
- A revised return that shows more exempt or reduced-rate income than the original has the increase added to income from other sources, except for Sixth Schedule Part 1 paragraphs 4, 5, 6, 7, 8, 17 and 35 and the salary exemption (section 67(15)).
- The portal shows "Revised return submission time expired" once the window closes; after that a correction goes through the circle.
- So: list what is wrong, what proof exists for the correct figure, and take both to a practitioner. Do not promise that a revision will fix it.

## Never
- Carry the draft's net wealth into next year when the submitted figure differs.
- Describe a return as filed by the taxpayer when a practitioner filed it; the pack should say who submitted.

/** What the options mean and do, by label. Must agree with the engine (engine/src/app.rs, planner.rs). */
export default {
  "Spending": [
    "What you could spend after tax and mortgage payments, pensions included, in today's euros. The plan makes your savings last until an age that only 1 in 20 people like you outlive, for most people 96 to 98. The chart ends there. If you live longer, your pensions go on.",
    "It comes from 2,000 possible futures based on past markets. The big number is the median: half of the futures are better, half worse. In 90% of them you land in the light band.",
    "Tap or drag over the chart to see another age. Pinch to zoom, or use the scroll wheel.",
  ],
  "Average over retirement": [
    "What you could spend on average from the day you stop working until the end of the plan, after tax and mortgage payments. It is worked out for each of the 2,000 futures, and this is the middle one. It stays the same whichever age you pick on the chart.",
    "Later years count for less, by the chance that you are still alive then: of people who are 65, about 71% of men and 78% of women reach 80, and 28% and 38% reach 90. Those are the death rates of 2025 (CBS) for the sex in the settings, or for both together. People will probably live longer than that.",
    "Use it to compare plans that differ in timing, such as an earlier ABP. An average hides bad years, so look at the band and the chance of falling below your minimum too.",
  ],
  "Sex": [
    "Women live longer on average, so their savings have to last longer, and their later years count for more in the average over retirement.",
    "Your savings last until the age that 1 in 20 people of your age and sex outlive. Planning only for your life expectancy would leave about half of people without savings at the end.",
    "Not set: the average of men and women together.",
  ],
  "Stop working at": [
    "From this age you no longer earn or save, and live on your savings and pensions. Choose \"now\" if you have stopped already. Past the AOW age the plan takes that for granted.",
    "Later means more savings, a higher ABP and fewer years to pay for, so more to spend a year.",
  ],
  "ABP from": [
    "The age your ABP pension starts. It can be before or after you stop working. If you get it already, choose \"already paid\" and fill in what you get in the settings.",
    "Each year before the AOW age lowers it by about 7%, for life. Starting early leaves more of your savings invested; starting late gives more income that lasts as long as you live.",
  ],
  "Leverage": [
    "How many euros of stocks you hold for each euro in your ETFs. 1x is plain ETFs. Above that, part goes into a fund that doubles the daily moves of the market (LVWC).",
    "More means higher expected spending, but deeper falls and a wider band. The plan keeps part of your savings out of the ETFs when this is too much risk for your Caution setting.",
  ],
  "Savings per month": [
    "What you put aside each month until you stop working, after the mortgage payment. It is the total: what you pay into the lijfrente comes out of it, and the rest goes into your ETFs.",
    "More now means more to spend later. When the mortgage is paid off before you stop, the payment is saved too.",
  ],
  "Future stock returns": [
    "\"As in the past\" uses the returns stocks really had since the 19th century and in recent decades.",
    "Many expect less from here. Move it to \"lower\" to see if your plan still holds. The plan knows about it, so it also spends and invests more carefully.",
  ],
  "Lijfrente per year": [
    "What you pay into the lijfrente each year until you stop working. It comes out of your savings per month; the rest goes into your ETFs. The slider ends at the most the tax rules allow (your jaarruimte).",
    "You get income tax back now, which the plan also puts into your ETFs, and you pay no box 3 on the lijfrente.",
    "The money is locked until the AOW age, so there is a little less to spend before it and more after. The plan then pays it out over 20 years, and you pay income tax on it, usually at a lower rate.",
  ],
  "Gross salary a year": [
    "Used for your tax: what you get back for mortgage interest and lijfrente payments, and how much you may pay into a lijfrente.",
    "It doesn't set how much you save. That is \"Savings per month\" on the main screen.",
  ],
  "AOW starts at": [
    "The age your state pension starts: 67 years and 3 months from 2028. It may rise further as people live longer.",
    "A later age means more years to pay for yourself. The ABP amounts and the lijfrente count from this age too.",
  ],
  "ABP so far": [
    "The gross yearly pension you would get from the AOW age if you stopped building up today. It is on mijnpensioenoverzicht.nl and in mijn ABP.",
    "If you stop early, the plan takes a value between this one and \"ABP if you keep working\".",
  ],
  "ABP if you keep working": [
    "The gross yearly pension from the AOW age if you work until then. It is on mijnpensioenoverzicht.nl and in mijn ABP.",
    "The difference with \"ABP so far\" is what you still build up, spread evenly over the years.",
  ],
  "Factor A": [
    "How much yearly pension you built up in one year. It is on your yearly pension statement (UPO).",
    "It lowers what you may pay into a lijfrente: each euro takes off €6.27 a year.",
  ],
  "Lijfrente balance": [
    "What is already in your lijfrente account. It is locked, so the plan doesn't use it before the AOW age. From then on it is paid out over 20 years and taxed as income.",
  ],
  "I own my home": [
    "On: the plan pays your share of the mortgage before anything you can spend, and counts its effect on your tax. The value of the home is not counted as money to spend.",
    "Off: there is no mortgage, and your rent has to come out of the spending shown.",
  ],
  "WOZ value": [
    "Only used for income tax: part of it counts as income, which reduces what you get back for mortgage interest. It has a small effect. The home itself is not counted as savings.",
  ],
  "Interest rate": [
    "Together with the payment and the end date it gives the debt that is left and the interest you can deduct. The plan keeps the rate until the end.",
    "The payment stays the same in euros, so inflation makes it lighter over time.",
  ],
  "I have a fiscal partner": [
    "On: you two share the tax-free amounts of box 3, so less of your savings is taxed. What your partner owns counts too.",
  ],
  "Partner's savings and investments": [
    "It uses up part of the tax-free amounts you share, so more here means more box 3 tax on your own savings. It is not counted as money you can spend.",
  ],
  "Box 3 on realised gains from 2029": [
    "On: from 2029 you pay tax on what your savings really earn, and on gains in your ETFs only when you sell. That is the adopted law. Until then you pay on an assumed return.",
    "Off: the assumed return stays for ever. Compare the two to see what the change costs you.",
  ],
  "Least I can live on": [
    "After tax and mortgage payments. The plan shows the chance that you ever fall below it after you stop working, and draws it as the dashed line.",
    "It doesn't change the plan itself. If the chance is too high, stop later, save more, or choose more caution.",
  ],
  "Caution": [
    "How much certainty is worth to you. The example shows what the setting means: the less the sure amount, the more cautious you are.",
    "More caution moves part of your savings from your stock ETFs to something safe, such as a savings account or short-term bonds. The plan assumes that earns 1% a year above inflation. The band gets narrower and the drops smaller, but there is usually less to spend.",
    "The split is shown below the slider. For later ages it depends on how the markets do, so it shows the middle outcome. Low settings can all give 100% ETFs, and then the plan is the same.",
  ],
};

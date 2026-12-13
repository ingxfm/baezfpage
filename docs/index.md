# BaezF

> BaezF helps teams ship changes faster and recover when something breaks. A 45-minute call is $500.

## Home

Hi, we are BaezF.

Shipping should be faster, and a failure should not take the product down.

We help engineering teams ship changes with less waiting, less downtime, and a recovery plan they have already tried.

We cover the whole world, because we have people in the Americas, Europe and East Asia.

Work we have done before: CI/CD pipeline setup, migrations, observability, and incident response.

## Three problems we keep seeing

### Changes take too long to reach users

People wait on each other, and the path to production is different every time.

### A failure means a person fixing it by hand

When something breaks, someone has to log in and repair it. A spare copy of the system is not ready to take over.

### Nobody has timed a full rebuild (migration)

If the servers die, we would rebuild them. That number is a guess. Someone remembers a migration that took about a month, or they hope the backups work. Nobody has started a clock, rebuilt the system from the files in git, and written down the real time.

## Three ways we fix that

### A repeatable path to production

The team can see what will ship, and they can do it again next week. Quality checks sit on that path, not on a list someone might skip.

### More than one copy of the system

A dead machine is not a dead product. Kubernetes keeps the copies running. If one falls over, another takes the traffic.

### A rebuild from files you have already timed

The servers, the settings, and the backups live in files: Terraform, Ansible, and Git. If you lose a site, you rebuild from those files. We time it. On one team in Japan, recovery went from an estimated month to a tested time under four hours, because someone ran the test.

## How a job starts

1. Book a 45-minute call. It costs $500. You pay when you pick the time.
2. You show us where it hurts: slow changes, a recovery that depends on one person, or a rebuild nobody has timed.
3. We name the smallest change that makes shipping faster and recovery automatic.

## What we do

We work on three outcomes. Tools come after the outcome. We name them so you know what the work is made of.

### A path to production the team can run again

We set up the steps from a code change to a running product. The same steps happen every time. Quality checks run on that path, so a bad change stops before users see it. When your tools change, the path can change with them. We use Git, and the CI you already run, such as GitHub Actions or Jenkins.

Done looks like: An engineer can ship without waiting for one specialist to do it by hand. The team can see what failed.

### A system that stays up when a machine dies

We run more than one copy of the service. Kubernetes watches them. If one dies, another takes the traffic. A person is not the restart button.

Done looks like: You can turn one machine off and the product stays up.

### A full rebuild (migration) you have timed

We put the servers, the settings, and the backups in files: Docker, Terraform, Ansible, and Git. Then we rebuild with a clock running. A backup you have never restored is a hope. A full rebuild should be a number of hours you have already seen.

Done looks like: You know how long a rebuild takes, because you have done it.

You can hire us to build any of these, and to keep them running.

## About

Hi, I'm Freddy Báez.

I lead BaezF. I'm a DevOps engineer.

A change should go through a CI/CD pipeline that checks quality before your users see it. That is the path from a code change to production. A disaster is a question of when, not if. We set up that path so it can change when your tools change. With Docker and Terraform we build environments you can recreate, instead of a machine that only one person knows how to fix.

On the call, tell us which result you want. We discuss your situation and craft a plan. You can hire us to build it, and to keep it running.

BaezF has more than 15 years of experience.

### Freddy Báez

He leads BaezF. He is a DevOps engineer.

Earlier work included quality checks on an industrial project in the Dominican Republic.

- On an electric-vehicle charger, cut defects that escaped testing from about 20% to about 10%.
- Put tests on the path to production, and cut repeat testing work by about 20%.
- On a support desk, closed 81% of the day's incidents, and wrote scripts so the common ones were handled the same way every time.
- Cut the time to repair an incident by about 10%.

Speaks Spanish and English. Certified in software testing (ISTQB), AWS, Azure, and Terraform.

### Fidel Báez

The more experienced DevOps engineer.

- Cut a monitoring bill from $3 million to $700,000 over a three-year contract. The alerts got quieter, not only cheaper.
- Cut a cloud bill by 40%, and cut the time to repair an incident by 40%.
- Took recovery from an estimated month to a tested time under four hours.
- Cut a yearly infrastructure bill from ¥50 million to ¥16 million.

He speaks English, Spanish, and Japanese. He is certified in AWS, Google Cloud, Azure, Terraform, and Kubernetes.

## Tools we use

Kubernetes, Docker, Terraform, Ansible, Git, GitHub Actions, Jenkins, AWS, Google Cloud, Azure, Prometheus, Grafana, Python, Go, Linux

The tool follows the job. If you already run something else, we start there.

## Where we are

We cover the whole world, because we have people in the Americas, Europe and East Asia.

We speak English, Spanish, or Japanese on calls.

If you are hiring, this page is the short version.

## Book a 45-minute call

The call costs $500. You pay on the booking page when you pick the time.

What would you like to accomplish?

- Improve the speed of changes so they reach users sooner
- Create failure and disaster recovery that does not need a person fixing it by hand
- Improve the time for a full rebuild (migration)

Then we discuss your situation and craft a plan. You can hire us to build any of these, and to keep them running.

Book at https://cal.com/f-b-lh1hhq/45min.

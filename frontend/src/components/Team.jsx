import React from "react";
import PageContainer from "./PageContainer";
import ProfileCard from "./ProfileCard";
import Reveal from "./Reveal";

const TEAM_MEMBERS = [
    {
        name: "B.Manoj Kumar",
        role: "AWS SDG LEAD",
        image:
            "https://media.licdn.com/dms/image/v2/D5603AQEjNxxxiMkJ0g/profile-displayphoto-scale_200_200/B56aJE2M6dKsAc-/0/1796451394891?e=2147483647&v=beta&t=EXAjul71s-qC9bTabuoz5xblu9FzPmM6I-9RDu8fMvk",
        github: "https://github.com/",
        linkedin: "https://in.linkedin.com/in/manojboggavarapu",
        email: "example@example.com",
    },
    {
        name: "G.Venkata Eswar Kumar",
        role: "Technical Events & Programs Lead",
        image: "",
        github: "https://github.com/",
        linkedin: "https://linkedin.com/",
        email: "example@example.com",
    },
    {
        name: "K.Balaji Sudarshan Reddy",
        role: "Software Development Lead",
        image: "",
        github: "https://github.com/",
        linkedin: "https://linkedin.com/",
        email: "example@example.com",
    },
    {
        name: "P.Mohan Krishna",
        role: "Technical Lead",
        image: "",
        github: "https://github.com/",
        linkedin: "https://linkedin.com/",
        email: "example@example.com",
    },
    {
        name: "N.Praveen Kumar",
        role: "Community & Outreach Lead",
        image: "",
        github: "https://github.com/",
        linkedin: "https://linkedin.com/",
        email: "example@example.com",
    },
];

const Team = () => {
    return (
        <section className="relative overflow-hidden">
            {/* Top-left corner pixel accent */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-0 grid grid-cols-3"
            >
                <span className="h-7 w-7 bg-[#141414]" />
                <span className="h-7 w-7 bg-transparent" />
                <span className="h-7 w-7 bg-[#111111]" />
                <span className="h-7 w-7 bg-transparent" />
                <span className="h-7 w-7 bg-[#ff7900]" />
                <span className="h-7 w-7 bg-transparent" />
                <span className="h-7 w-7 bg-[#111111]" />
            </div>

            {/* Bottom-right corner pixel accent */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 right-0 grid grid-cols-3"
            >
                <span className="h-7 w-7 bg-transparent" />
                <span className="h-7 w-7 bg-transparent" />
                <span className="h-7 w-7 bg-[#111111]" />
                <span className="h-7 w-7 bg-transparent" />
                <span className="h-7 w-7 bg-[#ff7900]" />
                <span className="h-7 w-7 bg-[#141414]" />
                <span className="h-7 w-7 bg-[#111111]" />
                <span className="h-7 w-7 bg-[#141414]" />
            </div>

            <PageContainer
                id="team"
                className="relative z-10 flex flex-col justify-center"
            >
                {/* Centered Heading */}
                <Reveal className="mx-auto flex max-w-2xl flex-col items-center text-center">
                    <div className="flex w-full items-center justify-center gap-4">
                        <span className="h-px flex-1 max-w-[110px] bg-[#262626]" />
                        <span className="font-mono text-xs tracking-[0.25em] text-[#ff7900]">
                            OUR TEAM
                        </span>
                        <span className="h-px flex-1 max-w-[110px] bg-[#262626]" />
                    </div>

                    <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                        Meet the 5 members
                    </h2>

                    <p className="mt-3 text-sm text-[#9a9a9a] sm:text-base">
                        Behind the group, building together with AWS.
                    </p>
                </Reveal>

                {/* 5-Member Grid */}
                <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
                    {TEAM_MEMBERS.map((member, idx) => (
                        <Reveal key={member.name} delay={idx * 70} className="h-full">
                            <ProfileCard {...member} />
                        </Reveal>
                    ))}
                </div>

                {/* Bottom AWS Divider */}
                <Reveal
                    delay={150}
                    className="mt-12 flex items-center justify-center gap-5"
                >
                    <span className="h-px flex-1 max-w-[140px] bg-[#262626]" />
                    <img
                        src="/images/aws logo.png"
                        alt="AWS"
                        className="h-8 w-auto object-contain"
                    />
                    <span className="h-px flex-1 max-w-[140px] bg-[#262626]" />
                </Reveal>
            </PageContainer>
        </section>
    );
};

export default Team;

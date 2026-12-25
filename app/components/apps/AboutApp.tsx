export function AboutApp() {
    return (
        <div className="space-y-5 text-gray-200">
            <div>
                <h2 className="text-lg font-semibold text-[#FFE083]">سبحان رسول‌زاده اصل</h2>
                <p className="text-xs text-gray-400 mt-0.5">
                    Mr.Sinre · Sobhan-SRZA · SobhanSRZA · SRZA · Persian Caesar
                </p>
            </div>

            <div className="flex flex-wrap gap-2">
                {["Full-Stack Developer", "Bot Developer", "Open-Source Contributor", "UI Designer"].map((tag) => (
                    <span
                        key={tag}
                        className="px-2 py-0.5 text-[10px] rounded-sm bg-[#2d3436] border border-gray-700 text-gray-300"
                    >
                        {tag}
                    </span>
                ))}
            </div>

            <p className="text-sm leading-relaxed text-gray-300">
                متولد ۲۰۰۵، برنامه‌نویس فول‌استک و توسعه‌دهنده‌ی حرفه‌ای. فعالیت از سال ۲۰۱۸ با
                تولید محتوا (S.R.Z.A Action) آغاز شد، سپس با بازی‌سازی و یوتیوب (S.R.Z.A Gamer)
                ادامه یافت و در نهایت به توسعه‌ی ربات‌های دیسکورد و پروژه‌های متن‌باز رسید.
            </p>

            <p className="text-sm leading-relaxed text-gray-300">
                در حال حاضر دانشجوی دانشگاه آزاد و فریلنسر حرفه‌ای با تمرکز بر پروژه‌های وب،
                ربات‌های دیسکورد و تلگرام، و مشارکت در پروژه‌های متن‌باز است. بنیان‌گذار تیم
                <span className="text-[#FFE083]"> Persian Caesar </span>
                است.
            </p>

            <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2 bg-[#2d3436] rounded-sm border border-gray-700/50">
                    <div className="text-gray-500">📍 موقعیت</div>
                    <div className="text-gray-200 mt-0.5">Ardabil, Iran</div>
                </div>
                <div className="p-2 bg-[#2d3436] rounded-sm border border-gray-700/50">
                    <div className="text-gray-500">💼 وضعیت</div>
                    <div className="text-gray-200 mt-0.5">Freelancer · Open to work</div>
                </div>
                <div className="p-2 bg-[#2d3436] rounded-sm border border-gray-700/50">
                    <div className="text-gray-500">🎓 تحصیل</div>
                    <div className="text-gray-200 mt-0.5">University Student</div>
                </div>
                <div className="p-2 bg-[#2d3436] rounded-sm border border-gray-700/50">
                    <div className="text-gray-500">🚀 از سال</div>
                    <div className="text-gray-200 mt-0.5">2018 — present</div>
                </div>
            </div>
        </div>
    );
}
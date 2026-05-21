
export type ClassificationResult = {
    section: string;
    mainKeyword: string;
    subKeyword?: string;
};

// Mapping definitions based on provided table
// Range helper: "161~165" -> [161, 162, 163, 164, 165]
const expandRange = (start: number, end: number): number[] => {
    const list = [];
    for (let i = start; i <= end; i++) {
        list.push(i);
    }
    return list;
};

// Map structure: ID -> Result
const ID_MAP: Record<number, ClassificationResult> = {};

const addMapping = (ids: (number | string)[], section: string, mainKeyword: string, subKeyword?: string) => {
    ids.forEach(id => {
        if (typeof id === 'number') {
            ID_MAP[id] = { section, mainKeyword, subKeyword };
        } else if (typeof id === 'string' && id.includes('~')) {
            const [start, end] = id.split('~').map(Number);
            const range = expandRange(start, end);
            range.forEach(rId => {
                ID_MAP[rId] = { section, mainKeyword, subKeyword };
            });
        }
    });
};

// --- SECTION 1: 신격/인격 ---
const SEC_1 = '신격/인격';
// 하나님
addMapping([6, 11, 25, 144, '161~165', 200, 207, 208, 214, 373, 391, 434, '464~466', 592, 603, 663, '708~711'], SEC_1, '하나님');
addMapping(['530~534', 549, 550], SEC_1, '하나님', '기운');
addMapping([712, 713, 722, '727~730'], SEC_1, '하나님', '출애굽');
addMapping([737, 738], SEC_1, '하나님', '삼위일체');
addMapping([744, 748], SEC_1, '하나님', '사랑');
addMapping([757, 771], SEC_1, '하나님', '영광');

// 예수님
addMapping([3, 26, 41, 49, 54, 57, 71, 104, 117, 150, 152, 159, '168~170', 190, 210, 211, 280, '337~340', 344, '358~360', '374~378', 404, '420~425', 428, 437, 451, 453, 505, 511, 518, 521, 526, 527, 543, 547, 566, 586, 587, 598, '604~612', 616, 618, 620, '637~639', 643, 646, 648, 658, 660, 759, 760, 765, 772, 773], SEC_1, '예수님');
addMapping([685], SEC_1, '예수님', 'J수난');
addMapping([687], SEC_1, '예수님', 'J사람');
addMapping(['688~690'], SEC_1, '예수님', 'J죽음');
addMapping([790], SEC_1, '예수님', '동정녀');
addMapping([788, 789], SEC_1, '예수님', '나사렛');
addMapping(['791~793'], SEC_1, '예수님', '대제사장');
addMapping([796], SEC_1, '예수님', '만찬');
addMapping([797, '883~889'], SEC_1, '예수님', 'J죄');
addMapping([844, 850], SEC_1, '예수님', '히브리내');
addMapping(['875~882'], SEC_1, '예수님', 'J인자');

// 성령님
addMapping([136, 137, '299~305', '307~309', 334, 395, '429~433', 516, 571, 585, 591, 617, 662, '664~667', 680, 683, 684, 763, 764, 938], SEC_1, '성령님');
// Note: 395 (NG선교) - mapped to 성령님 main, 'NG선교' sub based on pattern? Or just main? 
// Prompt says: "395(NG선교)". I will map 395 to Main: 성령님, Sub: NG선교
addMapping([395], SEC_1, '성령님', 'NG선교');


// --- SECTION 2: 성경/교리 ---
const SEC_2 = '성경/교리';
// 성경(구약)
addMapping([1, 45, 52, '72~74', 193, 226, 245, 335, 336, 345, 379, 380, 401, 402, 509, 510, 514, 519, 548, '560~564', '578~580', 599, 645, 661, 676, 761, 762, 778, 784], SEC_2, '성경(구약)');
addMapping([717, 820, 823, 902, 936], SEC_2, '성경(구약)', '말씀짝');
addMapping([939], SEC_2, '성경(구약)', '말씀곡해');
addMapping([758], SEC_2, '성경(구약)', '히브리서의명');

// 율법/계명
addMapping([37, 244, '441~444', 614, 615, 619, '745~747', 749, 753, 776, 785, '1040~1047'], SEC_2, '율법/계명');

// 십계
addMapping(['909~919'], SEC_2, '십계');

// 법궤
addMapping(['249~253', '362~365'], SEC_2, '법궤');

// 언약
addMapping([23, 116, 149, 787, 794, 795], SEC_2, '언약');

// 요한록
addMapping(['1054~1062', '1090~1098', 1106, 1107], SEC_2, '요한록');

// 안식일
addMapping([30, 33, 145, 146, 242, 243, 445, 596, 597, 739, 752], SEC_2, '안식일');


// --- SECTION 3: 구원/내세 ---
const SEC_3 = '구원/내세';
// 구원
addMapping([4, 13, 178, 386, 416, 417, 538, 718, 1122], SEC_3, '구원');
addMapping([66], SEC_3, '구원', '은혜');

// 영생
addMapping([595, 721, 945, 1039], SEC_3, '영생');
// 721(야훼=J) -> Sub: 야훼=J
addMapping([721], SEC_3, '영생', '야훼=J');

// 천국
addMapping([34, 64, '124~126', 140, 141, 176, '185~188', 264, 267, 273, 274, '327~330', 343, 474, 650, 659, 660, 674, 770, 800, 845, 846, '896~899', 900, 901, 946, '982~987'], SEC_3, '천국');
addMapping([264], SEC_3, '천국', '종');
addMapping([267], SEC_3, '천국', '영');
addMapping([273], SEC_3, '천국', '집');
addMapping([274], SEC_3, '천국', '복');

// 부활
addMapping([2, 130, 143, 293, 294, 339, 833, 842, 843, 965, 968, 969], SEC_3, '부활');
addMapping([512], SEC_3, '부활', '방주');
addMapping([824], SEC_3, '부활', '여리고');

// 성찬/세족
addMapping([65, 80, 209, 260, 448, 558, 719, 79, 122, 654, '951~953', 1121], SEC_3, '성찬/세족');


// --- SECTION 4: 신앙생활/성품 ---
const SEC_4 = '신앙생활/성품';
// 믿음
addMapping([12, 61, 81, 230, 381, 539, 575, 593, 594, 641, 653, 777, '805~809', '811~819', 821, 830, 849, 963, 964, 966, 967], SEC_4, '믿음');

// 행함/순종
addMapping([78, 92, 112, 177, 288, 318, 440, 826, 20, 32, 38, 39, 202, 675, 677], SEC_4, '행함/순종');

// 사랑/용서
addMapping([16, 76, 77, 99, 111, 134, 324, 325, 419, 421, 499, 502, 655, 798, 799, 852, 856, 17, 18, 35, 62, 75, '283~285', 427], SEC_4, '사랑/용서');
addMapping([852, 856], SEC_4, '사랑/용서', '이웃사랑');

// 회개
addMapping([43, 44, 60, 70, 95, 101, 118, 119, 191, 227, 269, 394, 396, '535~537', 743, 756, 775], SEC_4, '회개');
addMapping(['801~804'], SEC_4, '회개', '거짓죄');

// 기도
addMapping([40, 135, 151, 206, 517, 574, 281, 282, 291, 409], SEC_4, '기도');
addMapping([517], SEC_4, '기도', '주기도문');
addMapping([281, 282, 291], SEC_4, '기도', '서원');
addMapping([409], SEC_4, '기도', '금식');


// --- SECTION 5: 교회/직분 ---
const SEC_5 = '교회/직분';
// 성전/교회
addMapping([46, 108, '319~322', 959, 960, 166, 224, 232, 310, '312~314', 346, 368, 390, 392, 418, 426, 552, 577, 656], SEC_5, '성전/교회');

// 십일조/헌금
addMapping([36, 228, '350~352', 786, 961, 962, 157, 158, 184, 233, '370~372'], SEC_5, '십일조/헌금');

// 제자/직분
addMapping([47, 48, 678, 940, 941, 297, 298], SEC_5, '제자/직분');
addMapping([941], SEC_5, '제자/직분', '증인');
addMapping([298], SEC_5, '제자/직분', '청지기');

// 축복
addMapping([22, 133, '196~199', '215~219', 241, '255~259', '277~279', 326, 341, '347~349', 361, 366, 367, 397, 413, 446, '459~462', 508, 528, 529, 651, 652], SEC_5, '축복');


// --- SECTION 6: 인물 ---
const SEC_6 = '인물';
// 모세
addMapping([58, 82, 83, '479~481', 545, 555, 601, '692~698', 701, 703, '705~707', '733~736', 822, '920~922'], SEC_6, '모세');

// 아브람/야곱
addMapping([15, 138, '154~156', 490, 699, 732, 750, 751, 29, 74, 213, 353, 406, 447, 449, 947, 1118], SEC_6, '아브람/야곱');

// 다윗/다니엘
addMapping([27, 292, 295, 436, 463, '834~836', '493~497', '838~841'], SEC_6, '다윗/다니엘');

// 세례요한/베드로
addMapping([182, 183, '454~458', 525, 542, 544, 569, 570, 589, 590, 937, 153, 189, 556, 557, 560, 572, 686, 1206, 1207], SEC_6, '세례요한/베드로');


// --- SECTION 7: 종말/기타 ---
const SEC_7 = '종말/기타';
// 종말/심판
addMapping([195, 266, '522~524', '942~944', 588, 647, 682, '714~716', 720], SEC_7, '종말/심판');

// 사탄/마귀
addMapping([383, 394, 642, 473, 679, 261, 515, 700, 704], SEC_7, '사탄/마귀');

// 절기
addMapping([94, '171~174', 79, 80, 471, 127, 128, 280, 702, '42~44', '196~199', '207~211'], SEC_7, '절기');


export const CalebClassifier = {
    /**
     * Get classification information for a given board ID
     */
    classify: (id: number): ClassificationResult | null => {
        return ID_MAP[id] || null;
    },

    /**
     * Check if an ID exists in the map
     */
    exists: (id: number): boolean => {
        return !!ID_MAP[id];
    },

    getAllMappings: () => ID_MAP,

    // Helper functions for UI
    getSections: (): string[] => {
        const sections = new Set<string>();
        Object.values(ID_MAP).forEach(item => sections.add(item.section));
        return Array.from(sections);
    },

    getKeywords: (section: string): string[] => {
        const keywords = new Set<string>();
        Object.values(ID_MAP)
            .filter(item => item.section === section)
            .forEach(item => keywords.add(item.mainKeyword));
        return Array.from(keywords);
    },

    getSubKeywords: (section: string, mainKeyword: string): string[] => {
        const subKeywords = new Set<string>();
        Object.values(ID_MAP)
            .filter(item => item.section === section && item.mainKeyword === mainKeyword && item.subKeyword)
            .forEach(item => subKeywords.add(item.subKeyword!));
        return Array.from(subKeywords);
    }
};

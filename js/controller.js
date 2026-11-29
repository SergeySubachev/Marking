window.onload = () => {
    OnModeChange();
}

function OnModeChange() {
    document.getElementById("divGOST").hidden = !document.getElementById("radioGOST").checked;
    document.getElementById("divPIVRE").hidden = !document.getElementById("radioPIVRE").checked;
    document.getElementById("divPIVE").hidden = !document.getElementById("radioPIVE").checked;
    Clear();
}

function Clear() {
    let divResult = document.getElementById("divResult");
    divResult.innerHTML = '';
}

function ShowError() {
    let divResult = document.getElementById("divResult");
    divResult.innerHTML = "Не удалось расшифровать маркировку.";
}

const LEVEL_NAMES = [
    "Особовзрывобезопасное электрооборудование",
    "Взрывобезопасное электрооборудование",
    "Электрооборудование повышенной надежности против взрыва"
];
const EPL_LEVEL = { "Ga": 0, "Gb": 1, "Gc": 2 };
const EPL_NAMES = { "Ga": "очень высокий", "Gb": "высокий", "Gc": "повышенный" };
const LEVEL_EPL = ["Ga", "Gb", "Gc"];

//обозначения видов взрывозащиты (ГОСТ 31610.0-2019 и ранее); длинные - первыми для разбора без пробелов
const KINDS = {
    "pxb": 'Заполнение или продувка оболочки под избыточным давлением защитным газом, вид px: внутри оболочки - невзрывоопасная среда, оболочка для уровня Gb',
    "pyb": 'Заполнение или продувка оболочки под избыточным давлением защитным газом, вид py: внутри оболочки допускается оборудование уровня Gc, оболочка для уровня Gb',
    "pzc": 'Заполнение или продувка оболочки под избыточным давлением защитным газом, вид pz: внутри оболочки - невзрывоопасная среда, оболочка для уровня Gc',
    "px": 'Заполнение или продувка оболочки под избыточным давлением защитным газом, вид px: внутри оболочки - невзрывоопасная среда',
    "py": 'Заполнение или продувка оболочки под избыточным давлением защитным газом, вид py: внутри оболочки допускается оборудование уровня Gc',
    "pz": 'Заполнение или продувка оболочки под избыточным давлением защитным газом, вид pz: внутри оболочки - невзрывоопасная среда (только для зоны 2)',
    "nA": 'Защита вида "n": неискрящее электрооборудование (только для зоны 2)',
    "nC": 'Защита вида "n": искрящее электрооборудование с защищенными контактами (только для зоны 2)',
    "nR": 'Защита вида "n": оболочка с ограниченным пропуском газов (только для зоны 2)',
    "nL": 'Защита вида "n": электрооборудование с ограниченной энергией (только для зоны 2)',
    "db": 'Взрывонепроницаемая оболочка (для уровня Gb)',
    "dc": 'Взрывонепроницаемая оболочка (для уровня Gc)',
    "eb": 'Повышенная защита вида "e" (для уровня Gb)',
    "ec": 'Повышенная защита вида "e" (для уровня Gc)',
    "ia": 'Искробезопасная электрическая цепь (для уровня Ga)',
    "ib": 'Искробезопасная электрическая цепь (для уровня Gb)',
    "ic": 'Искробезопасная электрическая цепь (для уровня Gc)',
    "ma": 'Герметизация компаундом (для уровня Ga)',
    "mb": 'Герметизация компаундом (для уровня Gb)',
    "mc": 'Герметизация компаундом (для уровня Gc)',
    "ob": 'Масляное заполнение оболочки с токоведущими частями (для уровня Gb)',
    "oc": 'Масляное заполнение оболочки с токоведущими частями (для уровня Gc)',
    "d": 'Взрывонепроницаемая оболочка',
    "e": 'Повышенная защита вида "e"',
    "m": 'Герметизация компаундом',
    "p": 'Заполнение или продувка оболочки под избыточным давлением защитным газом',
    "o": 'Масляное заполнение оболочки с токоведущими частями',
    "q": 'Кварцевое заполнение оболочки с токоведущими частями',
    "n": 'Защита вида "n" (только для зоны 2)',
    "s": 'Специальный вид взрывозащиты'
};
const KIND_KEYS = Object.keys(KINDS).sort((a, b) => b.length - a.length);

const GROUPS = {
    "IIA": 'IIA - подгруппа электрооборудования. Электрооборудование является взрывозащищенным для взрывоопасных смесей категории IIA',
    "IIB": 'IIB - подгруппа электрооборудования. Электрооборудование является взрывозащищенным для взрывоопасных смесей категорий IIA и IIB',
    "IIC": 'IIC - подгруппа электрооборудования. Электрооборудование является взрывозащищенным для взрывоопасных смесей категорий IIA, IIB и IIC',
    "II": 'II - группа электрооборудования. Электрооборудование является взрывозащищенным для взрывоопасных смесей категорий IIA, IIB, IIC',
    "I": 'I - группа электрооборудования. Электрооборудование является взрывозащищенным для взрывоопасных смесей I категории (только для рудничного метана)'
};

//Разбор маркировки по ГОСТ: современной "1Ex db eb IIB T4 Gb" и старой "1ExdIIBT4"
function GetDescriptionGOST() {
    Clear();

    var tBox = document.getElementById("tbGOSTMark");
    var mark = tBox.value;
    if (mark == '') mark = tBox.placeholder;

    //без пробелов; похожие кириллические буквы заменяем латинскими
    const lat = { 'А': 'A', 'В': 'B', 'С': 'C', 'Е': 'E', 'Т': 'T', 'Х': 'X', 'а': 'a', 'е': 'e', 'о': 'o', 'р': 'p', 'с': 'c', 'х': 'x' };
    var s = mark.replace(/\s+/g, '').replace(/[АВСЕТХаеорсх]/g, ch => lat[ch]);
    var description = [];

    if (s.includes('III')) {
        ShowMessage("Маркировка электрооборудования для пылевых сред (группа III) пока не расшифровывается.");
        return;
    }

    //уровень (в маркировке по ТР ТС 012/2011 - цифра перед Ex)
    var level = -1;
    var c = s.charAt(0);
    if (c == '0' || c == '1' || c == '2') {
        level = Number(c);
        description.push(`${c} - Уровень взрывозащиты: "${LEVEL_NAMES[level]}"`);
        s = s.substring(1);
    }

    if (s.substring(0, 2) != 'Ex') {
        ShowError();
        return;
    }
    description.push('Ex - знак, указывающий на соответствие электрооборудования стандартам на взрывозащищенное электрооборудование');
    s = s.substring(2);

    //виды взрывозащиты - до обозначения группы (I, II, III)
    var groupPos = s.indexOf('I');
    if (groupPos <= 0) {
        ShowError();
        return;
    }
    var kinds = s.substring(0, groupPos);
    while (kinds.length > 0) {
        var key = KIND_KEYS.find(k => kinds.startsWith(k));
        if (!key) {
            ShowError();
            return;
        }
        description.push(`${key} - вид взрывозащиты: "${KINDS[key]}"`);
        kinds = kinds.substring(key.length);
    }
    s = s.substring(groupPos);

    var group = ["IIA", "IIB", "IIC", "II", "I"].find(g => s.startsWith(g));
    description.push(GROUPS[group]);
    s = s.substring(group.length);

    var tMatch = s.match(/^T([1-6])/);
    if (!tMatch) {
        ShowError();
        return;
    }
    var t = Number(tMatch[1]);
    var groupsList = [];
    for (var k = 1; k <= t; k++) groupsList.push('T' + k);
    description.push(`T${t} - температурный класс электрооборудования. Электрооборудование является взрывозащищенным для взрывоопасных смесей ${t == 1 ? 'группы' : 'групп'} ${groupsList.join(', ')}`);
    s = s.substring(2);

    //уровень взрывозащиты оборудования (EPL) - в современной маркировке в конце
    var eplMatch = s.match(/^(Ga|Gb|Gc)/);
    if (eplMatch) {
        var epl = eplMatch[1];
        description.push(`${epl} - уровень взрывозащиты оборудования (EPL): ${EPL_NAMES[epl]}. Соответствует уровню ${EPL_LEVEL[epl]} - "${LEVEL_NAMES[EPL_LEVEL[epl]]}"`);
        if (level >= 0 && level != EPL_LEVEL[epl])
            description.push(`Внимание: уровень ${level} перед Ex не совпадает с EPL ${epl}.`);
        s = s.substring(2);
    }
    else if (level >= 0) {
        description.push(`EPL в маркировке нет (маркировка по стандартам до ГОСТ 31610.0-2014). Уровню ${level} соответствует EPL ${LEVEL_EPL[level]}.`);
    }

    if (s.startsWith('X')) {
        description.push('X - знак особых условий применения: их нужно смотреть в сертификате и инструкции');
        s = s.substring(1);
    }
    else if (s.startsWith('U')) {
        description.push('U - знак Ex-компонента: применяется только в составе другого взрывозащищенного электрооборудования');
        s = s.substring(1);
    }

    if (s.length > 0) {
        ShowError();
        return;
    }

    ShowDescription(description);
}

function ShowMessage(text) {
    let divResult = document.getElementById("divResult");
    divResult.innerHTML = "";
    let p = document.createElement("p");
    p.innerText = text;
    divResult.appendChild(p);
}

function GetDescriptionPIVRE() {
    Clear();

    var tBox = document.getElementById("tbPIVREMark");
    var mark = tBox.value;
    if (mark == '') mark = tBox.placeholder;

    var description = [];

    if (mark.length < 6) {
        ShowError();
        return;
    }

    var level = mark.charAt(0);
    switch (level) {
        case 'О':
            description.push('О - Уровень взрывозащиты: "Особовзрывобезопасное электрооборудование"');
            break;
        case 'В':
            description.push('В - Уровень взрывозащиты: "Взрывобезопасное электрооборудование"');
            break;
        case 'Н':
            description.push('Н - Уровень взрывозащиты: "Электрооборудование повышенной надежности против взрыва"');
            break;
        default:
            ShowError();
            return;
    }

    var category = mark.substring(1, 2);
    switch (category) {
        case '1':
            description.push('1 - Наивышая категория взрывоопасной смеси, для которой электрооборудование является взрывозащищенным (для в.о.с. категории 1; по ГОСТ - IIA)');
            break;
        case '2':
            description.push('2 - Наивышая категория взрывоопасной смеси, для которой электрооборудование является взрывозащищенным (для в.о.с. категорий 1, 2; по ГОСТ - IIA)');
            break;
        case '3':
            description.push('3 - Наивышая категория взрывоопасной смеси, для которой электрооборудование является взрывозащищенным (для в.о.с. категорий 1-3; по ГОСТ - IIA, IIB)');
            break;
        case '4':
            description.push('4 - Наивышая категория взрывоопасной смеси, для которой электрооборудование является взрывозащищенным (для в.о.с. категорий 1-4; по ГОСТ - IIA, IIB, IIC)');
            break;
        default:
            ShowError();
            return;
    }

    var group = mark.substring(2, 4);
    switch (group) {
        case 'Т1':
            description.push('Т1 - Наивысшая группа взрывоопасной смеси, для которой электрооборудование является взрывозащищенным (для в.о.с. группы Т1)');
            break;
        case 'Т2':
            description.push('Т2 - Наивысшая группа взрывоопасной смеси, для которой электрооборудование является взрывозащищенным (для в.о.с. групп Т1 и Т2)');
            break;
        case 'Т3':
            description.push('Т3 - Наивысшая группа взрывоопасной смеси, для которой электрооборудование является взрывозащищенным (для в.о.с. групп Т1, Т2 и Т3)');
            break;
        case 'Т4':
            description.push('Т4 - Наивысшая группа взрывоопасной смеси, для которой электрооборудование является взрывозащищенным (для в.о.с. групп Т1, Т2, Т3 и Т4)');
            break;
        case 'Т5':
            description.push('Т5 - Наивысшая группа взрывоопасной смеси, для которой электрооборудование является взрывозащищенным (для в.о.с. групп Т1, Т2, Т3, Т4 и Т5)');
            break;
        default:
            ShowError();
            return;
    }

    var kinds = mark.substring(4);
    var i = 0;
    if (kinds.length > 0) {
        do {
            var kind = kinds.substring(i, i + 2);
            switch (kind) {
                case '-В':
                    description.push('В - вид взрывозащиты: "Взрывонепроницаемая оболочка"');
                    break;
                case '-П':
                    description.push('П - вид взрывозащиты: "Заполнение или продувка оболочки под избыточным давлением защитным газом"');
                    break;
                case '-И':
                    description.push('И - вид взрывозащиты: "Искробезопасная электрическая цепь"');
                    break;
                case '-К':
                    description.push('К - вид взрывозащиты: "Кварцевое заполнение оболочки с токоведущими частями"');
                    break;
                case '-М':
                    description.push('М - вид взрывозащиты: "Масляное заполнение оболочки с токоведущими частями"');
                    break;
                case '-А':
                    description.push('А - вид взрывозащиты: "Автоматическое отключение от источника электроэнергии"');
                    break;
                case '-С':
                    description.push('С - вид взрывозащиты: "Специальный вид взрывозащиты"');
                    break;
                case '-Н':
                    description.push('Н - вид взрывозащиты: "Повышенная надежность против взрыва (защита вида "е")"');
                    break;
                default:
                    ShowError();
                    return;
            }
            i += 2;
        } while (i < kinds.length);
    }
    else {
        ShowError();
        return;
    }

    ShowDescription(description);
}

function GetDescriptionPIVE() {
    Clear();

    var tBox = document.getElementById("tbPIVEMark");
    var mark = tBox.value;
    if (mark == '') mark = tBox.placeholder;

    var description = [];

    if (mark.length < 3) {
        ShowError();
        return;
    }

    var kind = mark.charAt(0);
    switch (kind) {
        case 'В':
            description.push('В - вид взрывозащиты: "Взрывонепроницаемая оболочка"');
            break;
        case 'П':
            description.push('П - вид взрывозащиты: "Заполнение или продувка оболочки под избыточным давлением защитным газом"');
            break;
        case 'И':
            description.push('И - вид взрывозащиты: "Искробезопасная электрическая цепь"');
            break;
        case 'К':
            description.push('К - вид взрывозащиты: "Кварцевое заполнение оболочки с токоведущими частями"');
            break;
        case 'М':
            description.push('М - вид взрывозащиты: "Масляное заполнение оболочки с токоведущими частями"');
            break;
        case 'А':
            description.push('А - вид взрывозащиты: "Автоматическое отключение от источника электроэнергии"');
            break;
        case 'С':
            description.push('С - вид взрывозащиты: "Специальный вид взрывозащиты"');
            break;
        case 'Н':
            description.push('Н - вид взрывозащиты: "Повышенная надежность против взрыва (защита вида "е")"');
            break;
        default:
            ShowError();
            return;
    }

    var category = mark.substring(1, 2);
    switch (category) {
        case '0':
            description.push('0 - показывает, что электрооборудование является взрывозащищенным для взрывоопасных смесей всех категорий (1, 2, 3, 4; по ГОСТ - IIA, IIB, IIC)');
            break;
        case '1':
            description.push('1 - наивысшая категория взрывоопасной смеси, для которой электрооборудование является взрывозащищенным (для в.о.с. 1 категории; по ГОСТ - IIA)');
            break;
        case '2':
            description.push('2 - наивысшая категория взрывоопасной смеси, для которой электрооборудование является взрывозащищенным (для в.о.с. категорий 1, 2; по ГОСТ - IIA)');
            break;
        case '3':
            description.push('3 - наивысшая категория взрывоопасной смеси, для которой электрооборудование является взрывозащищенным (для в.о.с. категорий 1, 2, 3; по ГОСТ - IIA, IIB)');
            break;
        case '4':
            description.push('4 - наивысшая категория взрывоопасной смеси, для которой электрооборудование является взрывозащищенным (для в.о.с. категорий 1, 2, 3, 4; по ГОСТ - IIA, IIB, IIC)');
            break;
        case 'М':
            description.push('М - второй вид взрывозащиты: "Масляное заполнение оболочки с токоведущими частями". Электрооборудование является взрывозащищенным для взрывоопасных смесей всех категорий (1, 2, 3, 4; по ГОСТ - IIA, IIB, IIC)');
            break;
        case 'П':
            description.push('П - второй вид взрывозащиты: "Заполнение или продувка оболочки под избыточным давлением защитным газом". Электрооборудование является взрывозащищенным для взрывоопасных смесей всех категорий (1, 2, 3, 4; по ГОСТ - IIA, IIB, IIC)');
            break;
        case 'Н':
            description.push('Н - второй вид взрывозащиты: "Повышенная надежность против взрыва (защита вида "е")". Электрооборудование является взрывозащищенным для взрывоопасных смесей всех категорий (1, 2, 3, 4; по ГОСТ - IIA, IIB, IIC)');
            break;
        default:
            ShowError();
            return;
    }

    var group = mark.substring(2, 3);
    switch (group) {
        case 'А':
            description.push('А - наивысшая группа взрывоопасной смеси, для которой электрооборудование является взрывозащищенным (для в.о.с. группы А; по ГОСТ - Т1)');
            break;
        case 'Б':
            description.push('Б - наивысшая группа взрывоопасной смеси, для которой электрооборудование является взрывозащищенным (для в.о.с. групп А, Б; по ГОСТ - Т1, Т2)');
            break;
        case 'Г':
            description.push('Г - наивысшая группа взрывоопасной смеси, для которой электрооборудование является взрывозащищенным (для в.о.с. групп А, Б, Г; по ГОСТ - Т1-Т4)');
            break;
        case 'Д':
            description.push('Д - наивысшая группа взрывоопасной смеси, для которой электрооборудование является взрывозащищенным (для в.о.с. групп А, Б, Г, Д; по ГОСТ - Т1-Т5)');
            break;
        default:
            ShowError();
            return;
    }

    ShowDescription(description);
}

function ShowDescription(description) {
    let divResult = document.getElementById("divResult");
    divResult.innerHTML = "";
    for (const it of description) {
        let p = document.createElement("p");
        p.innerText = it;
        p.style.lineHeight = 1.0;
        divResult.appendChild(p);
    }
}
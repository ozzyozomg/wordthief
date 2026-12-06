// gloss.js — learn-while-you-loot: short Chinese glosses for common
// English words. Every word you claim or steal shows its meaning on the
// loot card, in the steal banner, and in the end-of-game review list,
// so a heist doubles as vocabulary practice. Lookup falls back through
// regular inflections (cats -> CAT, running -> RUN, tried -> TRY).
(function (global) {
  "use strict";

  var GLOSS = {
    // animals & nature
    CAT:"猫",DOG:"狗",BIRD:"鸟",FISH:"鱼",HORSE:"马",COW:"奶牛",PIG:"猪",SHEEP:"绵羊",GOAT:"山羊",
    BEAR:"熊",LION:"狮子",TIGER:"老虎",WOLF:"狼",FOX:"狐狸",DEER:"鹿",RABBIT:"兔子",MOUSE:"老鼠",
    RAT:"大鼠",SNAKE:"蛇",FROG:"青蛙",DUCK:"鸭子",CHICKEN:"鸡",ELEPHANT:"大象",MONKEY:"猴子",
    PANDA:"熊猫",ZEBRA:"斑马",WHALE:"鲸鱼",SHARK:"鲨鱼",BEE:"蜜蜂",ANT:"蚂蚁",BUTTERFLY:"蝴蝶",
    SPIDER:"蜘蛛",TURTLE:"乌龟",CRAB:"螃蟹",SNAIL:"蜗牛",OWL:"猫头鹰",EAGLE:"鹰",PENGUIN:"企鹅",
    KOALA:"考拉",KANGAROO:"袋鼠",GIRAFFE:"长颈鹿",HIPPO:"河马",CROCODILE:"鳄鱼",DONKEY:"驴",
    CAMEL:"骆驼",BUFFALO:"水牛",SQUIRREL:"松鼠",BAT:"蝙蝠",WORM:"虫子",BEEF:"牛肉",PORK:"猪肉",
    TREE:"树",FLOWER:"花",GRASS:"草",LEAF:"叶子",ROSE:"玫瑰",APPLE:"苹果",BANANA:"香蕉",
    ORANGE:"橙子",GRAPE:"葡萄",PEACH:"桃子",PEAR:"梨",MELON:"瓜",LEMON:"柠檬",CHERRY:"樱桃",
    BERRY:"浆果",MANGO:"芒果",CARROT:"胡萝卜",POTATO:"土豆",TOMATO:"西红柿",ONION:"洋葱",
    CORN:"玉米",BEAN:"豆子",RICE:"米饭",WHEAT:"小麦",BREAD:"面包",CAKE:"蛋糕",CANDY:"糖果",
    CHEESE:"奶酪",EGG:"鸡蛋",MILK:"牛奶",BUTTER:"黄油",SUGAR:"糖",SALT:"盐",HONEY:"蜂蜜",
    COFFEE:"咖啡",TEA:"茶",JUICE:"果汁",SOUP:"汤",SALAD:"沙拉",PIZZA:"披萨",NOODLE:"面条",
    RIVER:"河",LAKE:"湖",SEA:"海",OCEAN:"海洋",MOUNTAIN:"山",HILL:"小山",FOREST:"森林",
    DESERT:"沙漠",ISLAND:"岛",BEACH:"海滩",SKY:"天空",CLOUD:"云",RAIN:"雨",SNOW:"雪",
    WIND:"风",STORM:"暴风雨",THUNDER:"雷",LIGHTNING:"闪电",SUN:"太阳",MOON:"月亮",STAR:"星星",
    EARTH:"地球",PLANET:"行星",ROCKET:"火箭",WORLD:"世界",NATURE:"自然",STONE:"石头",
    ROCK:"岩石",SAND:"沙子",FIRE:"火",WATER:"水",ICE:"冰",AIR:"空气",GOLD:"金子",SILVER:"银",
    DIAMOND:"钻石",PEARL:"珍珠",TREASURE:"宝藏",BRIDGE:"桥",CASTLE:"城堡",TOWER:"塔",
    // home & daily life
    HOUSE:"房子",HOME:"家",ROOM:"房间",DOOR:"门",WINDOW:"窗户",WALL:"墙",FLOOR:"地板",
    ROOF:"屋顶",KITCHEN:"厨房",BEDROOM:"卧室",BATHROOM:"浴室",GARDEN:"花园",TABLE:"桌子",
    CHAIR:"椅子",BED:"床",DESK:"书桌",LAMP:"台灯",CLOCK:"时钟",WATCH:"手表",PHONE:"电话",
    COMPUTER:"电脑",TV:"电视",RADIO:"收音机",CAMERA:"相机",KEY:"钥匙",BAG:"包",BOX:"盒子",
    CUP:"杯子",PLATE:"盘子",BOWL:"碗",SPOON:"勺子",FORK:"叉子",KNIFE:"刀",BOTTLE:"瓶子",
    PAPER:"纸",BOOK:"书",PEN:"钢笔",PENCIL:"铅笔",LETTER:"信",CARD:"卡片",MAP:"地图",
    PICTURE:"图片",PHOTO:"照片",MONEY:"钱",COIN:"硬币",PRICE:"价格",SHOP:"商店",MARKET:"市场",
    STREET:"街道",ROAD:"路",CITY:"城市",TOWN:"小镇",VILLAGE:"村庄",FARM:"农场",PARK:"公园",
    SCHOOL:"学校",HOSPITAL:"医院",HOTEL:"酒店",OFFICE:"办公室",LIBRARY:"图书馆",MUSEUM:"博物馆",
    TRAIN:"火车",BUS:"公交车",CAR:"汽车",BIKE:"自行车",BOAT:"船",SHIP:"大船",PLANE:"飞机",
    CART:"手推车",WHEEL:"轮子",TICKET:"票",TRIP:"旅行",JOURNEY:"旅程",HOLIDAY:"假期",
    MORNING:"早上",NIGHT:"夜晚",DAY:"白天",WEEK:"星期",MONTH:"月",YEAR:"年",TIME:"时间",
    TODAY:"今天",TOMORROW:"明天",YESTERDAY:"昨天",WINTER:"冬天",SUMMER:"夏天",SPRING:"春天",
    AUTUMN:"秋天",SEASON:"季节",WEATHER:"天气",BIRTHDAY:"生日",PARTY:"聚会",GIFT:"礼物",
    // people & body
    MAN:"男人",WOMAN:"女人",BOY:"男孩",GIRL:"女孩",BABY:"宝宝",CHILD:"孩子",FRIEND:"朋友",
    FAMILY:"家庭",MOTHER:"妈妈",FATHER:"爸爸",SISTER:"姐妹",BROTHER:"兄弟",TEACHER:"老师",
    STUDENT:"学生",DOCTOR:"医生",NURSE:"护士",FARMER:"农民",DRIVER:"司机",COOK:"厨师",
    SINGER:"歌手",ACTOR:"演员",ARTIST:"艺术家",WRITER:"作家",KING:"国王",QUEEN:"女王",
    PRINCE:"王子",HERO:"英雄",THIEF:"小偷",POLICE:"警察",PEOPLE:"人们",PERSON:"人",
    HEAD:"头",FACE:"脸",EYE:"眼睛",EAR:"耳朵",NOSE:"鼻子",MOUTH:"嘴",TOOTH:"牙齿",
    HAIR:"头发",HAND:"手",FINGER:"手指",ARM:"手臂",LEG:"腿",FOOT:"脚",ANKLE:"脚踝",
    KNEE:"膝盖",SHOULDER:"肩膀",BACK:"背",HEART:"心脏",BRAIN:"大脑",BLOOD:"血",BONE:"骨头",
    BODY:"身体",SMILE:"微笑",VOICE:"声音",NAME:"名字",WORD:"单词",STORY:"故事",SONG:"歌",
    MUSIC:"音乐",GAME:"游戏",BALL:"球",TOY:"玩具",KITE:"风筝",DOLL:"玩偶",PUZZLE:"拼图",
    // common verbs
    GO:"去",COME:"来",SEE:"看见",LOOK:"看",HEAR:"听见",LISTEN:"听",SPEAK:"说话",SAY:"说",
    TELL:"告诉",ASK:"问",ANSWER:"回答",READ:"读",WRITE:"写",WRITTEN:"写好的",LEARN:"学习",
    TEACH:"教",STUDY:"学习",WORK:"工作",PLAY:"玩",RUN:"跑",WALK:"走",JUMP:"跳",SWIM:"游泳",
    FLY:"飞",SING:"唱歌",DANCE:"跳舞",DRAW:"画画",COOK:"做饭",EAT:"吃",DRINK:"喝",
    SLEEP:"睡觉",WAKE:"醒来",SIT:"坐",STAND:"站",OPEN:"打开",CLOSE:"关上",START:"开始",
    STOP:"停下",HELP:"帮助",MAKE:"做",TAKE:"拿",GIVE:"给",GET:"得到",PUT:"放",FIND:"找到",
    KEEP:"保持",LET:"让",BEGIN:"开始",SHOW:"展示",TRY:"尝试",CALL:"打电话",TURN:"转弯",
    MOVE:"移动",LIVE:"生活",LOVE:"爱",LIKE:"喜欢",WANT:"想要",NEED:"需要",KNOW:"知道",
    THINK:"想",FEEL:"感觉",HAPPEN:"发生",BRING:"带来",BUY:"买",SELL:"卖",PAY:"付钱",
    SEND:"发送",BUILD:"建造",GROW:"生长",FALL:"落下",WIN:"赢",LOSE:"输",STEAL:"偷",
    CATCH:"抓住",KILL:"杀死",DIE:"死",SMILE:"微笑",LAUGH:"笑",CRY:"哭",WAIT:"等",
    VISIT:"参观",TRAVEL:"旅行",DRIVE:"开车",RIDE:"骑",CLIMB:"爬",PUSH:"推",PULL:"拉",
    CARRY:"搬",WASH:"洗",CLEAN:"打扫",COOK:"做饭",PLANT:"种",WATER:"浇水",FEED:"喂",
    HUNT:"打猎",FISH:"钓鱼",CAMP:"露营",SKI:"滑雪",SKATE:"滑冰",PAINT:"画画",SING:"唱歌",
    COUNT:"数数",SPELL:"拼写",GUESS:"猜",CHOOSE:"选择",CHANGE:"改变",FOLLOW:"跟随",
    MEET:"遇见",TALK:"谈话",SHOUT:"喊",WHISPER:"耳语",DREAM:"做梦",HOPE:"希望",WISH:"祝愿",
    REMEMBER:"记得",FORGET:"忘记",UNDERSTAND:"理解",BELIEVE:"相信",AGREE:"同意",PROMISE:"承诺",
    // adjectives & feelings
    GOOD:"好的",BAD:"坏的",BIG:"大的",SMALL:"小的",LONG:"长的",SHORT:"短的",TALL:"高的",
    HIGH:"高的",LOW:"低的",FAST:"快的",SLOW:"慢的",HOT:"热的",COLD:"冷的",WARM:"温暖的",
    COOL:"凉爽的",HAPPY:"开心的",SAD:"难过的",ANGRY:"生气的",TIRED:"累的",HUNGRY:"饿的",
    THIRSTY:"渴的",SICK:"生病的",HEALTHY:"健康的",STRONG:"强壮的",WEAK:"虚弱的",YOUNG:"年轻的",
    OLD:"老的",NEW:"新的",EASY:"容易的",HARD:"困难的",DIFFICULT:"难的",SIMPLE:"简单的",
    BEAUTIFUL:"美丽的",PRETTY:"漂亮的",UGLY:"丑的",CLEAN:"干净的",DIRTY:"脏的",BRIGHT:"明亮的",
    DARK:"黑暗的",LIGHT:"轻的",HEAVY:"重的",FULL:"满的",EMPTY:"空的",RICH:"富有的",
    POOR:"贫穷的",FREE:"免费的",BUSY:"忙的",QUIET:"安静的",LOUD:"吵的",SOFT:"柔软的",
    SWEET:"甜的",SOUR:"酸的",BITTER:"苦的",FRESH:"新鲜的",SAFE:"安全的",DANGEROUS:"危险的",
    BRAVE:"勇敢的",KIND:"善良的",FUNNY:"好笑的",SERIOUS:"严肃的",CLEVER:"聪明的",SILLY:"傻的",
    PROUD:"自豪的",SHY:"害羞的",LONELY:"孤单的",LUCKY:"幸运的",GREAT:"伟大的",WONDERFUL:"精彩的",
    FAMOUS:"有名的",IMPORTANT:"重要的",DIFFERENT:"不同的",SAME:"相同的",TRUE:"真的",FALSE:"假的",
    RIGHT:"对的",WRONG:"错的",READY:"准备好的",SURE:"肯定的",AFRAID:"害怕的",EXCITED:"兴奋的",
    SURPRISED:"惊讶的",INTERESTING:"有趣的",BORING:"无聊的",USEFUL:"有用的",SPECIAL:"特别的",
    PERFECT:"完美的",MAGIC:"魔法的",GOLDEN:"金色的",EARLY:"早的",LATE:"晚的",FIRST:"第一",
    LAST:"最后的",NEXT:"下一个",EVERY:"每个",OTHER:"其他的",MANY:"许多",MUCH:"许多",
    MORE:"更多",MOST:"最多",LITTLE:"少量的",FEW:"很少的",ALL:"全部",SOME:"一些",ANY:"任何",
    // colors, numbers, school & more
    RED:"红色",BLUE:"蓝色",GREEN:"绿色",YELLOW:"黄色",BLACK:"黑色",WHITE:"白色",
    BROWN:"棕色",PINK:"粉色",PURPLE:"紫色",GREY:"灰色",COLOR:"颜色",ONE:"一",TWO:"二",
    THREE:"三",FOUR:"四",FIVE:"五",SIX:"六",SEVEN:"七",EIGHT:"八",NINE:"九",TEN:"十",
    HUNDRED:"百",THOUSAND:"千",NUMBER:"数字",QUESTION:"问题",ANSWER:"答案",LESSON:"课程",
    CLASS:"班级",EXAM:"考试",HOMEWORK:"作业",ENGLISH:"英语",CHINESE:"中文",MATH:"数学",
    SCIENCE:"科学",HISTORY:"历史",ART:"美术",SPORT:"运动",FOOTBALL:"足球",BASKETBALL:"篮球",
    TENNIS:"网球",SWIMMING:"游泳",RUNNING:"跑步",DANCING:"跳舞",SINGING:"唱歌",READING:"阅读",
    WRITING:"写作",COOKING:"烹饪",FISHING:"钓鱼",CAMPING:"露营",SHOPPING:"购物",TRAVELLING:"旅行",
    PICNIC:"野餐",CINEMA:"电影院",MOVIE:"电影",THEATRE:"剧院",CONCERT:"音乐会",FESTIVAL:"节日",
    CHRISTMAS:"圣诞节",HALLOWEEN:"万圣节",EASTER:"复活节",VALENTINE:"情人节",WEDDING:"婚礼",
    BREAKFAST:"早餐",LUNCH:"午餐",DINNER:"晚餐",RESTAURANT:"餐厅",CAFE:"咖啡馆",BAKERY:"面包房",
    SUPERMARKET:"超市",BOOKSHOP:"书店",TOYSHOP:"玩具店",ZOO:"动物园",AQUARIUM:"水族馆",
    PLAYGROUND:"操场",SWIMMINGPOOL:"游泳池",BEACH:"海滩",MOUNTAIN:"山",RIVER:"河",LAKE:"湖",
    FOREST:"森林",ISLAND:"岛",DESERT:"沙漠",CITY:"城市",VILLAGE:"村庄",FARM:"农场",
    GARDEN:"花园",PARK:"公园",STREET:"街道",BRIDGE:"桥",CASTLE:"城堡",TOWER:"塔",
    PALACE:"宫殿",TEMPLE:"庙",CHURCH:"教堂",MOSQUE:"清真寺",PYRAMID:"金字塔",STATUE:"雕像",
    FOUNTAIN:"喷泉",MARKET:"市场",HARBOR:"港口",AIRPORT:"机场",STATION:"车站",HOTEL:"酒店",
    HOSPITAL:"医院",SCHOOL:"学校",LIBRARY:"图书馆",MUSEUM:"博物馆",OFFICE:"办公室",
    FACTORY:"工厂",BANK:"银行",POSTOFFICE:"邮局",FIRESTATION:"消防站",POLICESTATION:"警察局",
    // extra everyday words that turn up in heists
    ANKLES:"脚踝",CRATER:"陨石坑",JAZZ:"爵士乐",ORIENTAL:"东方的",RELATION:"关系",TERMINAL:"终端",
    AILMENT:"小病",MATURE:"成熟的",MORALE:"士气",MORTAL:"终有一死的",AMULET:"护身符",
    TURMOIL:"混乱",CRATE:"板条箱",PACT:"约定",CANT:"黑话",TACT:"机智",COAT:"外套",
    BOAT:"船",GOAT:"山羊",ROAD:"路",LOAD:"装载",TOAD:"蟾蜍",SOAP:"肥皂",ROPE:"绳子",
    HOPE:"希望",NOTE:"笔记",VOTE:"投票",CODE:"代码",MODE:"模式",STONE:"石头",PHONE:"电话",
    ALONE:"独自的",BONE:"骨头",ZONE:"区域",TONE:"语气",PLANE:"飞机",CRANE:"起重机",
    TRAIN:"火车",RAIN:"雨",BRAIN:"大脑",CHAIN:"链子",PAIN:"疼痛",GAIN:"获得",MAIN:"主要的",
    SPAIN:"西班牙",PLAIN:"平原",GRAIN:"谷物",STAIN:"污渍",TRAIL:"小径",SNAIL:"蜗牛",
    MAIL:"邮件",SAIL:"航行",TAIL:"尾巴",NAIL:"钉子",FAIL:"失败",JAIL:"监狱",HAIL:"冰雹",
    WAIT:"等",PAINT:"油漆",POINT:"点",JOINT:"关节",COIN:"硬币",JOIN:"加入",OIL:"油",
    BOIL:"煮沸",SOIL:"土壤",TOILET:"厕所",NOISE:"噪音",VOICE:"声音",CHOICE:"选择",
    BOY:"男孩",TOY:"玩具",JOY:"喜悦",ENJOY:"享受",EMPLOY:"雇用",DESTROY:"摧毁",
    DAY:"白天",WAY:"路",SAY:"说",PLAY:"玩",STAY:"停留",AWAY:"离开",TODAY:"今天",
    HOLIDAY:"假期",BIRTHDAY:"生日",SUNDAY:"星期日",MONDAY:"星期一",TUESDAY:"星期二",
    WEDNESDAY:"星期三",THURSDAY:"星期四",FRIDAY:"星期五",SATURDAY:"星期六",
    JANUARY:"一月",FEBRUARY:"二月",MARCH:"三月",APRIL:"四月",MAY:"五月",JUNE:"六月",
    JULY:"七月",AUGUST:"八月",SEPTEMBER:"九月",OCTOBER:"十月",NOVEMBER:"十一月",DECEMBER:"十二月",
    MORNING:"早上",EVENING:"晚上",AFTERNOON:"下午",MIDNIGHT:"午夜",NOON:"正午",
    BREAKFAST:"早餐",LUNCH:"午餐",DINNER:"晚餐",SUPPER:"晚饭",SNACK:"零食",DESSERT:"甜点",
    CHOCOLATE:"巧克力",ICECREAM:"冰淇淋",COOKIE:"饼干",BISCUIT:"饼干",SANDWICH:"三明治",
    HAMBURGER:"汉堡",HOTDOG:"热狗",STEAK:"牛排",CHICKEN:"鸡肉",FISH:"鱼肉",SHRIMP:"虾",
    CRAB:"螃蟹",LOBSTER:"龙虾",SALMON:"三文鱼",TUNA:"金枪鱼",BACON:"培根",SAUSAGE:"香肠",
    HAM:"火腿",LAMB:"羊肉",DUCK:"鸭肉",GOOSE:"鹅",TURKEY:"火鸡",RABBIT:"兔肉",
    APPLE:"苹果",PEAR:"梨",PEACH:"桃子",PLUM:"李子",GRAPE:"葡萄",MELON:"瓜",KIWI:"猕猴桃",
    PAPAYA:"木瓜",COCONUT:"椰子",PINEAPPLE:"菠萝",STRAWBERRY:"草莓",BLUEBERRY:"蓝莓",
    RASPBERRY:"覆盆子",BLACKBERRY:"黑莓",WATERMELON:"西瓜",CANTALOUPE:"哈密瓜",
    CARROT:"胡萝卜",POTATO:"土豆",TOMATO:"西红柿",CUCUMBER:"黄瓜",LETTUCE:"生菜",
    CABBAGE:"卷心菜",BROCCOLI:"西兰花",SPINACH:"菠菜",PEPPER:"胡椒",GARLIC:"大蒜",
    GINGER:"姜",MUSHROOM:"蘑菇",PUMPKIN:"南瓜",CORN:"玉米",PEA:"豌豆",BEAN:"豆子",
    NUT:"坚果",ALMOND:"杏仁",WALNUT:"核桃",PEANUT:"花生",CHESTNUT:"栗子",HAZELNUT:"榛子",
    MILK:"牛奶",CHEESE:"奶酪",BUTTER:"黄油",YOGURT:"酸奶",CREAM:"奶油",HONEY:"蜂蜜",
    JAM:"果酱",SYRUP:"糖浆",VINEGAR:"醋",OIL:"油",SALT:"盐",PEPPER:"胡椒",SPICE:"香料",
    HERB:"香草",TEA:"茶",COFFEE:"咖啡",JUICE:"果汁",SODA:"苏打水",BEER:"啤酒",WINE:"葡萄酒",
    WATER:"水",ICE:"冰",STEAM:"蒸汽",SMOKE:"烟",FIRE:"火",FLAME:"火焰",ASH:"灰烬",
    DUST:"灰尘",MUD:"泥",CLAY:"黏土",SAND:"沙子",STONE:"石头",ROCK:"岩石",METAL:"金属",
    IRON:"铁",STEEL:"钢",COPPER:"铜",GOLD:"金子",SILVER:"银",BRONZE:"青铜",DIAMOND:"钻石",
    RUBY:"红宝石",EMERALD:"祖母绿",SAPPHIRE:"蓝宝石",PEARL:"珍珠",JADE:"玉",CRYSTAL:"水晶",
    GLASS:"玻璃",PLASTIC:"塑料",WOOD:"木头",PAPER:"纸",CLOTH:"布",SILK:"丝绸",COTTON:"棉花",
    WOOL:"羊毛",LEATHER:"皮革",FUR:"毛皮",FEATHER:"羽毛",SHELL:"贝壳",HORN:"角",TAIL:"尾巴",
    WING:"翅膀",BEAK:"鸟嘴",CLAW:"爪子",PAW:"爪子",HOOF:"蹄子",MANE:"鬃毛",TRUNK:"象鼻",
    NECK:"脖子",CHEST:"胸",STOMACH:"胃",WAIST:"腰",HIP:"臀部",THIGH:"大腿",CALF:"小腿",
    HEEL:"脚跟",TOE:"脚趾",THUMB:"拇指",WRIST:"手腕",ELBOW:"肘",CHIN:"下巴",CHEEK:"脸颊",
    FOREHEAD:"额头",LIP:"嘴唇",TONGUE:"舌头",THROAT:"喉咙",LUNG:"肺",LIVER:"肝",KIDNEY:"肾",
    MUSCLE:"肌肉",SKIN:"皮肤",HAIR:"头发",BEARD:"胡子",MOUSTACHE:"小胡子",EYEBROW:"眉毛",
    EYELASH:"睫毛",NAIL:"指甲",TEAR:"眼泪",SWEAT:"汗",BREATH:"呼吸",COUGH:"咳嗽",SNEEZE:"喷嚏",
    FEVER:"发烧",PAIN:"疼痛",WOUND:"伤口",SCAR:"疤痕",BRUISE:"淤青",BANDAGE:"绷带",
    MEDICINE:"药",PILL:"药丸",VITAMIN:"维生素",HEALTH:"健康",DISEASE:"疾病",VIRUS:"病毒",
    BACTERIA:"细菌",INFECTION:"感染",ALLERGY:"过敏",ASTHMA:"哮喘",DIABETES:"糖尿病",
    CANCER:"癌症",HEARTATTACK:"心脏病发作",STROKE:"中风",SURGERY:"手术",OPERATION:"手术",
    TREATMENT:"治疗",THERAPY:"疗法",RECOVERY:"康复",REST:"休息",EXERCISE:"锻炼",DIET:"饮食",
    NUTRITION:"营养",CALORIE:"卡路里",PROTEIN:"蛋白质",CARBOHYDRATE:"碳水化合物",FAT:"脂肪",
    FIBER:"纤维",MINERAL:"矿物质",VITAMIN:"维生素",WATER:"水",SLEEP:"睡眠",DREAM:"梦",
    NIGHTMARE:"噩梦",INSOMNIA:"失眠",FATIGUE:"疲劳",ENERGY:"能量",STRENGTH:"力量",
    ENDURANCE:"耐力",FLEXIBILITY:"柔韧性",BALANCE:"平衡",COORDINATION:"协调",SPEED:"速度",
    AGILITY:"敏捷",POWER:"力量",STAMINA:"体力",FITNESS:"健身",YOGA:"瑜伽",MEDITATION:"冥想",
    BREATHING:"呼吸",RELAXATION:"放松",STRESS:"压力",ANXIETY:"焦虑",DEPRESSION:"抑郁",
    HAPPINESS:"幸福",JOY:"喜悦",LOVE:"爱",HATE:"恨",ANGER:"愤怒",FEAR:"恐惧",SADNESS:"悲伤",
    SURPRISE:"惊讶",DISGUST:"厌恶",SHAME:"羞耻",GUILT:"内疚",PRIDE:"骄傲",JEALOUSY:"嫉妒",
    ENVY:"羡慕",GRATITUDE:"感激",HOPE:"希望",FAITH:"信仰",TRUST:"信任",DOUBT:"怀疑",
    CONFIDENCE:"自信",COURAGE:"勇气",PATIENCE:"耐心",KINDNESS:"善良",GENEROSITY:"慷慨",
    HONESTY:"诚实",LOYALTY:"忠诚",RESPECT:"尊重",RESPONSIBILITY:"责任",FREEDOM:"自由",
    JUSTICE:"正义",PEACE:"和平",WAR:"战争",VICTORY:"胜利",DEFEAT:"失败",SUCCESS:"成功",
    FAILURE:"失败",ACHIEVEMENT:"成就",GOAL:"目标",DREAM:"梦想",AMBITION:"雄心",PASSION:"热情",
    TALENT:"天赋",SKILL:"技能",KNOWLEDGE:"知识",WISDOM:"智慧",EXPERIENCE:"经验",MEMORY:"记忆",
    IMAGINATION:"想象力",CREATIVITY:"创造力",CURIOSITY:"好奇心",INTEREST:"兴趣",HOBBY:"爱好",
    COLLECTION:"收藏",STAMP:"邮票",COIN:"硬币",CARD:"卡片",BOOK:"书",COMIC:"漫画",
    NOVEL:"小说",POEM:"诗",STORY:"故事",FAIRYTALE:"童话",LEGEND:"传说",MYTH:"神话",
    HISTORY:"历史",GEOGRAPHY:"地理",BIOLOGY:"生物",CHEMISTRY:"化学",PHYSICS:"物理",
    MATHEMATICS:"数学",LITERATURE:"文学",PHILOSOPHY:"哲学",PSYCHOLOGY:"心理学",ECONOMICS:"经济学",
    POLITICS:"政治",LAW:"法律",MEDICINE:"医学",ENGINEERING:"工程",ARCHITECTURE:"建筑",
    DESIGN:"设计",FASHION:"时尚",BEAUTY:"美丽",MAKEUP:"化妆",PERFUME:"香水",JEWELRY:"珠宝",
    WATCH:"手表",GLASSES:"眼镜",SUNGLASSES:"太阳镜",HAT:"帽子",CAP:"帽子",SCARF:"围巾",
    GLOVE:"手套",SOCK:"袜子",SHOE:"鞋",BOOT:"靴子",SANDAL:"凉鞋",SNEAKER:"运动鞋",
    SHIRT:"衬衫",TSHIRT:"T恤",BLOUSE:"女衬衫",DRESS:"连衣裙",SKIRT:"裙子",PANTS:"裤子",
    JEANS:"牛仔裤",SHORTS:"短裤",COAT:"外套",JACKET:"夹克",SWEATER:"毛衣",HOODIE:"连帽衫",
    SUIT:"西装",TIE:"领带",BELT:"腰带",UNDERWEAR:"内衣",PAJAMAS:"睡衣",SWIMSUIT:"泳衣",
    UNIFORM:"制服",COSTUME:"服装",MASK:"面具",CROWN:"皇冠",HELMET:"头盔",BACKPACK:"背包",
    HANDBAG:"手提包",WALLET:"钱包",PURSE:"钱包",UMBRELLA:"雨伞",KEYCHAIN:"钥匙链",
    PHONE:"手机",LAPTOP:"笔记本电脑",TABLET:"平板电脑",DESKTOP:"台式机",PRINTER:"打印机",
    SCANNER:"扫描仪",KEYBOARD:"键盘",MOUSE:"鼠标",MONITOR:"显示器",SPEAKER:"音箱",
    HEADPHONE:"耳机",MICROPHONE:"麦克风",CAMERA:"相机",VIDEO:"视频",PHOTO:"照片",
    IMAGE:"图片",PICTURE:"图片",DRAWING:"绘画",PAINTING:"油画",SKETCH:"素描",CARTOON:"卡通",
    ANIMATION:"动画",FILM:"电影",MOVIE:"电影",SERIES:"剧集",EPISODE:"一集",SEASON:"一季",
    ACTOR:"演员",ACTRESS:"女演员",DIRECTOR:"导演",PRODUCER:"制片人",SCRIPT:"剧本",
    SCREENPLAY:"剧本",SUBTITLE:"字幕",TRAILER:"预告片",POSTER:"海报",TICKET:"票",
    POPCORN:"爆米花",CINEMA:"电影院",THEATRE:"剧院",CONCERT:"音乐会",FESTIVAL:"节日",
    EXHIBITION:"展览",MUSEUM:"博物馆",GALLERY:"画廊",LIBRARY:"图书馆",BOOKSTORE:"书店",
    CAFE:"咖啡馆",RESTAURANT:"餐厅",BAR:"酒吧",CLUB:"俱乐部",GYM:"健身房",POOL:"泳池",
    PARK:"公园",BEACH:"海滩",MOUNTAIN:"山",FOREST:"森林",LAKE:"湖",RIVER:"河",
    WATERFALL:"瀑布",CAVE:"洞穴",VOLCANO:"火山",GLACIER:"冰川",CANYON:"峡谷",CLIFF:"悬崖",
    VALLEY:"山谷",PLAIN:"平原",PLATEAU:"高原",PENINSULA:"半岛",ISLAND:"岛",CONTINENT:"大陆",
    OCEAN:"海洋",SEA:"海",BAY:"海湾",GULF:"海湾",STRAIT:"海峡",CHANNEL:"海峡",
    HARBOR:"港口",PORT:"港口",DOCK:"码头",PIER:"码头",LIGHTHOUSE:"灯塔",BRIDGE:"桥",
    TUNNEL:"隧道",ROAD:"路",HIGHWAY:"高速公路",STREET:"街道",AVENUE:"大道",BOULEVARD:"林荫大道",
    ALLEY:"小巷",SQUARE:"广场",PLAZA:"广场",PARK:"公园",GARDEN:"花园",FOREST:"森林",
    ZOO:"动物园",AQUARIUM:"水族馆",BOTANICALGARDEN:"植物园",NATIONALPARK:"国家公园",
    WILDLIFE:"野生动物",HABITAT:"栖息地",ECOSYSTEM:"生态系统",CLIMATE:"气候",WEATHER:"天气",
    SEASON:"季节",TEMPERATURE:"温度",HUMIDITY:"湿度",PRESSURE:"气压",WIND:"风",RAIN:"雨",
    SNOW:"雪",HAIL:"冰雹",FOG:"雾",MIST:"薄雾",DEW:"露水",FROST:"霜",ICE:"冰",
    THUNDER:"雷",LIGHTNING:"闪电",STORM:"暴风雨",HURRICANE:"飓风",TORNADO:"龙卷风",
    EARTHQUAKE:"地震",TSUNAMI:"海啸",FLOOD:"洪水",DROUGHT:"干旱",WILDFIRE:"野火",
    AVALANCHE:"雪崩",LANDSLIDE:"滑坡",VOLCANO:"火山",ERUPTION:"喷发",LAVA:"熔岩",
    MAGMA:"岩浆",ASH:"火山灰",SMOKE:"烟",DUST:"灰尘",SANDSTORM:"沙尘暴",BLIZZARD:"暴风雪",
    MONSOON:"季风",TYPHOON:"台风",CYCLONE:"气旋",ANTICYCLONE:"反气旋",FRONT:"锋面",
    COLD:"冷的",HOT:"热的",WARM:"温暖的",COOL:"凉爽的",DRY:"干燥的",WET:"潮湿的",
    HUMID:"潮湿的",ARID:"干旱的",TROPICAL:"热带的",POLAR:"极地的",TEMPERATE:"温带的",
    EQUATORIAL:"赤道的",CONTINENTAL:"大陆性的",MARITIME:"海洋性的",ALPINE:"高山的",
    DESERT:"沙漠",TUNDRA:"苔原",TAIGA:"针叶林",SAVANNA:"草原",STEPPE:"草原",PRAIRIE:"草原",
    JUNGLE:"丛林",RAINFOREST:"雨林",MANGROVE:"红树林",WETLAND:"湿地",SWAMP:"沼泽",
    MARSH:"沼泽",BOG:"沼泽",FEN:"沼泽",MOOR:"荒野",HEATH:"荒野",SCRUBLAND:"灌木丛",
    GRASSLAND:"草原",MEADOW:"草地",PASTURE:"牧场",FIELD:"田野",FARM:"农场",RANCH:"牧场",
    ORCHARD:"果园",VINEYARD:"葡萄园",PLANTATION:"种植园",GREENHOUSE:"温室",GARDEN:"花园",
    PARK:"公园",PLAYGROUND:"操场",SPORTSFIELD:"运动场",STADIUM:"体育场",ARENA:"竞技场",
    GYMNASIUM:"体育馆",POOL:"泳池",COURT:"球场",TRACK:"跑道",RINK:"溜冰场",SLOPE:"斜坡",
    TRAIL:"小径",PATH:"小路",ROUTE:"路线",JOURNEY:"旅程",TRIP:"旅行",TOUR:"旅游",
    VACATION:"假期",HOLIDAY:"假期",ADVENTURE:"冒险",EXPEDITION:"探险",VOYAGE:"航行",
    CRUISE:"巡航",FLIGHT:"航班",DRIVE:"驾驶",RIDE:"骑行",HIKE:"徒步",CAMP:"露营",
    PICNIC:"野餐",BARBECUE:"烧烤",PARTY:"聚会",CELEBRATION:"庆祝",FESTIVAL:"节日",
    CARNIVAL:"狂欢节",PARADE:"游行",FIREWORKS:"烟花",CONCERT:"音乐会",SHOW:"演出",
    PERFORMANCE:"表演",PLAY:"戏剧",OPERA:"歌剧",BALLET:"芭蕾",DANCE:"舞蹈",MUSIC:"音乐",
    SONG:"歌",MELODY:"旋律",RHYTHM:"节奏",BEAT:"节拍",TUNE:"曲调",LYRIC:"歌词",
    CHORUS:"合唱",VERSE:"诗节",INTRO:"前奏",OUTRO:"尾奏",SOLO:"独奏",
    DUET:"二重唱",TRIO:"三重奏",QUARTET:"四重奏",ORCHESTRA:"管弦乐队",BAND:"乐队",
    CHOIR:"合唱团",SINGER:"歌手",MUSICIAN:"音乐家",COMPOSER:"作曲家",CONDUCTOR:"指挥",
    PIANO:"钢琴",GUITAR:"吉他",VIOLIN:"小提琴",CELLO:"大提琴",FLUTE:"长笛",TRUMPET:"小号",
    SAXOPHONE:"萨克斯",CLARINET:"单簧管",DRUM:"鼓",HARP:"竖琴",ORGAN:"风琴",ACCORDION:"手风琴",
    HARMONICA:"口琴",BANJO:"班卓琴",MANDOLIN:"曼陀林",UKULELE:"尤克里里",KEYBOARD:"键盘",
    SYNTHESIZER:"合成器",MICROPHONE:"麦克风",SPEAKER:"音箱",AMPLIFIER:"放大器",HEADPHONE:"耳机"
  };

  var IRREGULAR = {
    CHILDREN:"孩子们",MEN:"男人们",WOMEN:"女人们",FEET:"脚（复数）",TEETH:"牙齿（复数）",
    MICE:"老鼠（复数）",GEESE:"鹅（复数）",PEOPLE:"人们",WENT:"去了",SAW:"看见了",
    TOOK:"拿了",GAVE:"给了",FOUND:"找到了",THOUGHT:"想了",BROUGHT:"带来了",
    BOUGHT:"买了",CAUGHT:"抓住了",TAUGHT:"教了",WROTE:"写了",SPOKE:"说了",
    DROVE:"开车了",RODE:"骑了",SWAM:"游泳了",SANG:"唱了",RAN:"跑了",SAT:"坐了",
    STOOD:"站了",SLEPT:"睡了",KEPT:"保持了",LEFT:"离开了",FELT:"感觉了",MET:"遇见了",
    PAID:"付了",SAID:"说了",TOLD:"告诉了",SOLD:"卖了",WON:"赢了",LOST:"输了",
    GREW:"长大了",KNEW:"知道了",FLEW:"飞了",DREW:"画了",ATE:"吃了",DRANK:"喝了",
    BEGAN:"开始了",BROKE:"打破了",CHOSE:"选择了",FORGOT:"忘记了",GOT:"得到了",
    HID:"藏了",HELD:"握住了",HEARD:"听见了",LEARNED:"学会了",LEANT:"靠了",
    MEANT:"意思是",READ:"读了",ROSE:"升起了",SHONE:"照耀了",SHOOK:"摇了",
    STOLE:"偷了",TORE:"撕了",UNDERSTOOD:"理解了",WOKE:"醒了",WORE:"穿了",
    BETTER:"更好的",BEST:"最好的",WORSE:"更坏的",WORST:"最坏的",MORE:"更多",MOST:"最多"
  };

  function candidates(w) {
    var out = [w];
    function add(x) { if (x && x.length >= 2 && out.indexOf(x) < 0) out.push(x); }
    if (/IES$/.test(w)) add(w.slice(0, -3) + "Y");
    if (/IED$/.test(w)) add(w.slice(0, -3) + "Y");
    if (/ING$/.test(w)) {
      var b = w.slice(0, -3);
      add(b); add(b + "E");
      if (b.length > 2 && b[b.length - 1] === b[b.length - 2]) add(b.slice(0, -1));
    }
    if (/ED$/.test(w)) {
      var e = w.slice(0, -2);
      add(e); add(e + "E"); add(w.slice(0, -1));
      if (e.length > 2 && e[e.length - 1] === e[e.length - 2]) add(e.slice(0, -1));
    }
    if (/EST$/.test(w)) { add(w.slice(0, -3)); add(w.slice(0, -3) + "E"); }
    if (/ER$/.test(w)) { add(w.slice(0, -2)); add(w.slice(0, -2) + "E"); }
    if (/LY$/.test(w)) add(w.slice(0, -2));
    if (/ES$/.test(w)) add(w.slice(0, -2));
    if (/S$/.test(w)) add(w.slice(0, -1));
    if (/NESS$/.test(w)) add(w.slice(0, -4));
    if (/FUL$/.test(w)) add(w.slice(0, -3));
    if (/LESS$/.test(w)) add(w.slice(0, -4));
    return out;
  }

  // Chinese gloss for a word, or "" when we have none yet.
  function lookup(word) {
    var w = String(word || "").toUpperCase();
    if (IRREGULAR[w]) return IRREGULAR[w];
    if (GLOSS[w]) return GLOSS[w];
    var cs = candidates(w);
    for (var i = 0; i < cs.length; i++) {
      if (IRREGULAR[cs[i]]) return IRREGULAR[cs[i]];
      if (GLOSS[cs[i]]) return GLOSS[cs[i]];
    }
    return "";
  }

  // "PLANET · 行星" for cards and banners; plain word when unglossed.
  function label(word) {
    var g = lookup(word);
    return g ? String(word).toUpperCase() + " · " + g : String(word).toUpperCase();
  }

  var WT_GLOSS = { lookup: lookup, label: label, size: Object.keys(GLOSS).length };
  global.WT_GLOSS = WT_GLOSS;
  if (typeof module !== "undefined" && module.exports) module.exports = WT_GLOSS;
})(typeof window !== "undefined" ? window : globalThis);

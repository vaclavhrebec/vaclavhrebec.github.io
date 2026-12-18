# Builds latinum/data/texts5.js: many more, and longer, Latin readings straight from the Perseus canonical-latinLit TEI files (CC BY-SA 3.0).
# Source repository: https://github.com/PerseusDL/canonical-latinLit (path data/...). The Latin is copied as in the edition, only whitespace is normalised;
# passages already present in texts.js ... texts4.js are skipped, so nothing appears twice. Each reading is 250-500 words (up to about one page).
import re, json, sys, glob, unicodedata, html
import xml.etree.ElementTree as ET
B = '/home/claude/perseusdl/canonical-latinlit/data/'
SITE = '/home/claude/vaclavhrebec.github.io/latinum/data/'
OUT = SITE + 'texts5.js'
NS = '{http://www.tei-c.org/ns/1.0}'
DRY = '--dry' in sys.argv
KEEP = {'hist': 0.45, 'orat': 0.4, 'poet': 0.45, 'fath': 0.8, 'med': 1.0}

# id, file, author, work, topic, base gradus, cite prefix, sizes (words per reading), optional regex on the citation (only these parts), optional regex to skip
S = [250, 330, 400, 460, 380, 440, 300, 480]
SRC = [
 # ---- history and biography
 ('bc', 'phi0448/phi002/phi0448.phi002.perseus-lat2.xml', 'Caesar', 'De bello civili', 'hist', 5, 'BC ', [300, 380, 440, 320, 460, 400, 350, 480], None, None),
 ('bg', 'phi0448/phi001/phi0448.phi001.perseus-lat2.xml', 'Caesar', 'De bello Gallico', 'hist', 4, 'BG ', [300, 380, 440, 340, 460, 400, 360, 470], r'^[134567]\.', None),
 ('bafr', 'phi0426/phi001/phi0426.phi001.perseus-lat1.xml', 'Pseudo-Caesar', 'De bello Africo', 'hist', 6, 'B. Afr. ', [320, 420], None, None),
 ('balex', 'phi0428/phi001/phi0428.phi001.perseus-lat1.xml', 'Pseudo-Caesar', 'De bello Alexandrino', 'hist', 6, 'B. Alex. ', [330, 440], None, None),
 ('iug', 'phi0631/phi002/phi0631.phi002.perseus-lat3.xml', 'Sallust', 'Bellum Iugurthinum', 'hist', 6, 'Iug. ', [300, 400, 470, 350, 430, 480, 380], None, None),
 ('nepcim', 'phi0588/abo005/phi0588.abo005.perseus-lat2.xml', 'Cornelius Nepos', 'Cimon', 'hist', 3, 'Nep. Cim. ', [260], None, None),
 ('neparis', 'phi0588/abo003/phi0588.abo003.perseus-lat2.xml', 'Cornelius Nepos', 'Aristides', 'hist', 3, 'Nep. Arist. ', [250], None, None),
 ('nepepam', 'phi0588/abo015/phi0588.abo015.perseus-lat2.xml', 'Cornelius Nepos', 'Epaminondas', 'hist', 4, 'Nep. Epam. ', [280, 340], None, None),
 ('nephann', 'phi0588/abo023/phi0588.abo023.perseus-lat2.xml', 'Cornelius Nepos', 'Hannibal', 'hist', 4, 'Nep. Hann. ', [290, 380], None, None),
 ('nepham', 'phi0588/abo022/phi0588.abo022.perseus-lat2.xml', 'Cornelius Nepos', 'Hamilcar', 'hist', 4, 'Nep. Ham. ', [250], None, None),
 ('nepcat', 'phi0588/abo024/phi0588.abo024.perseus-lat2.xml', 'Cornelius Nepos', 'Cato', 'hist', 4, 'Nep. Cat. ', [250], None, None),
 ('nepatt', 'phi0588/abo025/phi0588.abo025.perseus-lat2.xml', 'Cornelius Nepos', 'Atticus', 'hist', 5, 'Nep. Att. ', [300, 380, 450], None, None),
 ('nepag', 'phi0588/abo017/phi0588.abo017.perseus-lat2.xml', 'Cornelius Nepos', 'Agesilaus', 'hist', 4, 'Nep. Ages. ', [260], None, None),
 ('neptim', 'phi0588/abo020/phi0588.abo020.perseus-lat2.xml', 'Cornelius Nepos', 'Timoleon', 'hist', 4, 'Nep. Timol. ', [250], None, None),
 ('liv1', 'phi0914/phi001/phi0914.phi001.perseus-lat3.xml', 'Livy', 'Ab urbe condita 1', 'hist', 7, 'Liv. ', [400, 450, 380, 480, 420, 460, 400, 440], r'^1\.', None),
 ('liv2', 'phi0914/phi001/phi0914.phi001.perseus-lat3.xml', 'Livy', 'Ab urbe condita 2', 'hist', 7, 'Liv. ', [400, 450, 380, 480, 420], r'^2\.', None),
 ('liv21', 'phi0914/phi001/phi0914.phi001.perseus-lat3.xml', 'Livy', 'Ab urbe condita 21 (Hannibal)', 'hist', 7, 'Liv. ', [420, 460, 380, 480, 440, 400], r'^21\.', None),
 ('liv22', 'phi0914/phi001/phi0914.phi001.perseus-lat3.xml', 'Livy', 'Ab urbe condita 22 (Cannae)', 'hist', 7, 'Liv. ', [420, 460, 380, 480, 440], r'^22\.', None),
 ('tacann', 'phi1351/phi005/phi1351.phi005.perseus-lat2.xml', 'Tacitus', 'Annales', 'hist', 8, 'Tac. Ann. ', [380, 450, 400, 480, 420, 460, 440], None, None),
 ('tachist', 'phi1351/phi004/phi1351.phi004.perseus-lat2.xml', 'Tacitus', 'Historiae', 'hist', 8, 'Tac. Hist. ', [400, 450, 480, 420, 440], None, None),
 ('tacag', 'phi1351/phi001/phi1351.phi001.perseus-lat2.xml', 'Tacitus', 'Agricola', 'hist', 7, 'Tac. Agr. ', [320, 400, 460, 380, 440, 420], None, None),
 ('tacger', 'phi1351/phi002/phi1351.phi002.perseus-lat2.xml', 'Tacitus', 'Germania', 'hist', 7, 'Tac. Germ. ', [320, 400, 440, 380], None, None),
 ('suetjul', 'phi1348/abo011/phi1348.abo011.rolfe-lat1.xml', 'Suetonius', 'Divus Iulius', 'hist', 6, 'Suet. Iul. ', [320, 400, 460, 380], None, None),
 ('suetaug', 'phi1348/abo012/phi1348.abo012.perseus-lat2.xml', 'Suetonius', 'Divus Augustus', 'hist', 6, 'Suet. Aug. ', [420, 480, 400, 450], None, None),
 ('suettib', 'phi1348/abo013/phi1348.abo013.perseus-lat2.xml', 'Suetonius', 'Tiberius', 'hist', 6, 'Suet. Tib. ', [340, 420, 460, 380], None, None),
 ('suetcal', 'phi1348/abo014/phi1348.abo014.perseus-lat2.xml', 'Suetonius', 'Caligula', 'hist', 6, 'Suet. Cal. ', [340, 420, 460], None, None),
 ('suetcl', 'phi1348/abo015/phi1348.abo015.perseus-lat2.xml', 'Suetonius', 'Divus Claudius', 'hist', 6, 'Suet. Claud. ', [340, 420, 400], None, None),
 ('suetner', 'phi1348/abo016/phi1348.abo016.perseus-lat2.xml', 'Suetonius', 'Nero', 'hist', 6, 'Suet. Ner. ', [340, 420, 460, 380], None, None),
 ('curt', 'phi0860/phi001/phi0860.phi001.perseus-lat2.xml', 'Curtius Rufus', 'Historiae Alexandri Magni', 'hist', 6, 'Curt. ', [320, 400, 460, 380, 440, 420, 360, 470], None, None),
 ('flor', 'phi1242/phi001/phi1242.phi001.perseus-lat1.xml', 'Florus', 'Epitome rerum Romanarum', 'hist', 6, 'Flor. ', [300, 400, 450, 380, 430], None, None),
 ('valmax', 'phi1038/phi001/phi1038.phi001.perseus-lat1.xml', 'Valerius Maximus', 'Facta et dicta memorabilia', 'hist', 5, 'Val. Max. ', [300, 380, 440, 360, 420, 400, 460], None, None),
 ('hadr', 'phi2331/phi001/phi2331.phi001.perseus-lat2.xml', 'Historia Augusta', 'Vita Hadriani', 'hist', 7, 'HA Hadr. ', [320, 400, 440], None, None),
 ('alsev', 'phi2331/phi018/phi2331.phi018.perseus-lat2.xml', 'Historia Augusta', 'Alexander Severus', 'hist', 7, 'HA Alex. ', [320, 400, 440, 380], None, None),
 ('amm', 'stoa0023/stoa001/stoa0023.stoa001.perseus-lat2.xml', 'Ammianus Marcellinus', 'Res gestae', 'hist', 8, 'Amm. ', [380, 450, 420, 480, 400], None, None),
 # ---- oratory, letters, philosophy, prose
 ('ver', 'phi0474/phi005/phi0474.phi005.perseus-lat2.xml', 'Cicero', 'In Verrem', 'orat', 7, 'Cic. Verr. ', [380, 450, 420, 480, 400, 440], None, None),
 ('rosc', 'phi0474/phi002/phi0474.phi002.perseus-lat2.xml', 'Cicero', 'Pro Sex. Roscio Amerino', 'orat', 7, 'Cic. S. Rosc. ', [380, 450, 420, 400], None, None),
 ('mur', 'phi0474/phi014/phi0474.phi014.perseus-lat2.xml', 'Cicero', 'Pro Murena', 'orat', 7, 'Cic. Mur. ', [380, 450, 420], None, None),
 ('cael', 'phi0474/phi024/phi0474.phi024.perseus-lat2.xml', 'Cicero', 'Pro Caelio', 'orat', 7, 'Cic. Cael. ', [380, 450, 420, 400], None, None),
 ('mil', 'phi0474/phi031/phi0474.phi031.perseus-lat2.xml', 'Cicero', 'Pro Milone', 'orat', 7, 'Cic. Mil. ', [380, 450, 420, 400], None, None),
 ('imp', 'phi0474/phi009/phi0474.phi009.perseus-lat2.xml', 'Cicero', 'De imperio Cn. Pompei', 'orat', 7, 'Cic. Man. ', [380, 450], None, None),
 ('phil', 'phi0474/phi035/phi0474.phi035.perseus-lat2.xml', 'Cicero', 'Philippicae', 'orat', 8, 'Cic. Phil. ', [400, 460, 420, 480, 440], None, None),
 ('catmai', 'phi0474/phi051/phi0474.phi051.perseus-lat2.xml', 'Cicero', 'Cato maior de senectute', 'orat', 6, 'Cic. Sen. ', [320, 400, 460, 380, 440, 420], None, None),
 ('lael', 'phi0474/phi052/phi0474.phi052.perseus-lat2.xml', 'Cicero', 'Laelius de amicitia', 'orat', 6, 'Cic. Lael. ', [320, 400, 460, 380, 440], None, None),
 ('off', 'phi0474/phi055/phi0474.phi055.perseus-lat2.xml', 'Cicero', 'De officiis', 'orat', 7, 'Cic. Off. ', [380, 450, 420, 480, 400, 440], None, None),
 ('tusc', 'phi0474/phi049/phi0474.phi049.perseus-lat2.xml', 'Cicero', 'Tusculanae disputationes', 'orat', 8, 'Cic. Tusc. ', [400, 460, 420, 480, 440, 400], None, None),
 ('nd', 'phi0474/phi050/phi0474.phi050.perseus-lat2.xml', 'Cicero', 'De natura deorum', 'orat', 8, 'Cic. ND ', [400, 460, 420, 480], None, None),
 ('rp', 'phi0474/phi043/phi0474.phi043.perseus-lat2.xml', 'Cicero', 'De re publica', 'orat', 8, 'Cic. Rep. ', [380, 450, 420, 400], None, None),
 ('orat', 'phi0474/phi037/phi0474.phi037.perseus-lat2.xml', 'Cicero', 'De oratore', 'orat', 8, 'Cic. De or. ', [400, 460, 420, 480], None, None),
 ('brut', 'phi0474/phi039/phi0474.phi039.perseus-lat2.xml', 'Cicero', 'Brutus', 'orat', 8, 'Cic. Brut. ', [400, 460, 420], None, None),
 ('fam', 'phi0474/phi056/phi0474.phi056.perseus-lat2.xml', 'Cicero', 'Epistulae ad familiares', 'orat', 6, 'Cic. Fam. ', [320, 400, 460, 380, 440, 420], None, None),
 ('att', 'phi0474/phi057/phi0474.phi057.perseus-lat2.xml', 'Cicero', 'Epistulae ad Atticum', 'orat', 6, 'Cic. Att. ', [320, 400, 460, 380, 440, 420], None, None),
 ('qfr', 'phi0474/phi058/phi0474.phi058.perseus-lat2.xml', 'Cicero', 'Epistulae ad Quintum fratrem', 'orat', 6, 'Cic. QF ', [320, 400], None, None),
 ('sen', 'phi1017/phi015/phi1017.phi015.perseus-lat2.xml', 'Seneca', 'Epistulae morales', 'orat', 7, 'Sen. Ep. ', [380, 450, 420, 480, 400, 440, 360, 460], None, None),
 ('ira', 'stoa0255/stoa010/stoa0255.stoa010.perseus-lat2.xml', 'Seneca', 'De ira', 'orat', 7, 'Sen. Ira ', [380, 450, 420, 480], None, None),
 ('brev', 'stoa0255/stoa004/stoa0255.stoa004.perseus-lat2.xml', 'Seneca', 'De brevitate vitae', 'orat', 7, 'Sen. Brev. ', [380, 450, 420], None, None),
 ('tranq', 'stoa0255/stoa013/stoa0255.stoa013.perseus-lat2.xml', 'Seneca', 'De tranquillitate animi', 'orat', 7, 'Sen. Tranq. ', [380, 450, 420], None, None),
 ('vitb', 'stoa0255/stoa014/stoa0255.stoa014.perseus-lat2.xml', 'Seneca', 'De vita beata', 'orat', 7, 'Sen. Vit. ', [380, 450], None, None),
 ('clem', 'phi1017/phi014/phi1017.phi014.perseus-lat2.xml', 'Seneca', 'De clementia', 'orat', 7, 'Sen. Clem. ', [380, 450, 420], None, None),
 ('benef', 'phi1017/phi013/phi1017.phi013.perseus-lat2.xml', 'Seneca', 'De beneficiis', 'orat', 7, 'Sen. Ben. ', [380, 450, 420, 480], None, None),
 ('plin', 'phi1318/phi001/phi1318.phi001.perseus-lat1.xml', 'Pliny the Younger', 'Epistulae', 'orat', 6, 'Plin. Ep. ', [320, 400, 460, 380, 440, 420, 480], None, None),
 ('gell', 'phi1254/phi001/phi1254.phi001.perseus-lat2.xml', 'Aulus Gellius', 'Noctes Atticae', 'orat', 6, 'Gell. ', [320, 400, 460, 380, 440, 420, 480], None, None),
 ('quint', 'phi1002/phi001/phi1002.phi001.perseus-lat2.xml', 'Quintilian', 'Institutio oratoria', 'orat', 8, 'Quint. ', [380, 450, 420, 480, 440], None, None),
 ('apul', 'phi1212/phi001/phi1212.phi001.perseus-lat1.xml', 'Apuleius', 'Apologia', 'orat', 8, 'Apul. Apol. ', [380, 450, 420], None, None),
 ('flori', 'phi1212/phi003/phi1212.phi003.perseus-lat2.xml', 'Apuleius', 'Florida', 'orat', 8, 'Apul. Flor. ', [380, 450], None, None),
 ('vitr', 'phi1056/phi001/phi1056.phi001.perseus-lat2.xml', 'Vitruvius', 'De architectura', 'orat', 7, 'Vitr. ', [380, 450, 420, 480, 400], None, None),
 ('cels', 'phi0836/phi002/phi0836.phi002.perseus-lat5.xml', 'Celsus', 'De medicina', 'orat', 7, 'Cels. ', [380, 450, 420], None, None),
 ('col', 'phi0845/phi002/phi0845.phi002.perseus-lat3.xml', 'Columella', 'Res rustica', 'orat', 7, 'Col. ', [380, 450, 420], None, None),
 ('cato', 'stoa0079/stoa001/stoa0079.stoa001.perseus-lat1.xml', 'Cato the Elder', 'De agri cultura', 'orat', 5, 'Cato Agr. ', [300, 380, 420], None, None),
 ('pliny', 'phi0978/phi001/phi0978.phi001.perseus-lat2.xml', 'Pliny the Elder', 'Naturalis historia', 'orat', 7, 'Plin. NH ', [380, 450, 420, 480, 400, 440], None, None),
 ('petr', 'phi0972/phi001/phi0972.phi001.perseus-lat2.xml', 'Petronius', 'Satyricon', 'orat', 7, 'Petr. ', [330, 400, 450, 380, 430], None, None),
 ('apic', 'phi2003/phi001/phi2003.phi001.perseus-lat1.xml', 'Apicius', 'De re coquinaria', 'orat', 5, 'Apic. ', [260, 330], None, None),
 ('sen1', 'phi1014/phi003/phi1014.phi003.perseus-lat1.xml', 'Seneca the Elder', 'Suasoriae', 'orat', 8, 'Sen. Suas. ', [380, 450, 420], None, None),
 # ---- poetry
 ('aen', 'phi0690/phi003/phi0690.phi003.perseus-lat2.xml', 'Virgil', 'Aeneis', 'poet', 7, 'Aen. ', [260, 330, 300, 380, 280, 350, 320, 400, 300, 360], r'^[1-5]\.|^[7-9]\.|^1[0-2]\.', None),
 ('georg', 'phi0690/phi002/phi0690.phi002.perseus-lat2.xml', 'Virgil', 'Georgica', 'poet', 7, 'G. ', [260, 330, 300, 380, 280, 350], None, None),
 ('ecl', 'phi0690/phi001/phi0690.phi001.perseus-lat2.xml', 'Virgil', 'Eclogae', 'poet', 6, 'Ecl. ', [260, 320, 280], None, None),
 ('met', 'phi0959/phi006/phi0959.phi006.perseus-lat2.xml', 'Ovid', 'Metamorphoses', 'poet', 7, 'Met. ', [260, 330, 300, 380, 280, 350, 320, 400, 300, 360, 340, 380], None, None),
 ('fast', 'phi0959/phi007/phi0959.phi007.perseus-lat2.xml', 'Ovid', 'Fasti', 'poet', 7, 'Fast. ', [260, 330, 300, 380], None, None),
 ('trist', 'phi0959/phi008/phi0959.phi008.perseus-lat2.xml', 'Ovid', 'Tristia', 'poet', 7, 'Tr. ', [260, 330, 300], None, None),
 ('am', 'phi0959/phi001/phi0959.phi001.perseus-lat2.xml', 'Ovid', 'Amores', 'poet', 6, 'Am. ', [260, 330, 300], None, None),
 ('her', 'phi0959/phi002/phi0959.phi002.perseus-lat2.xml', 'Ovid', 'Heroides', 'poet', 6, 'Her. ', [260, 330, 300], None, None),
 ('ars', 'phi0959/phi004/phi0959.phi004.perseus-lat2.xml', 'Ovid', 'Ars amatoria', 'poet', 6, 'Ars ', [260, 330, 300], None, None),
 ('luc', 'phi0917/phi001/phi0917.phi001.perseus-lat2.xml', 'Lucan', 'Pharsalia', 'poet', 8, 'Luc. ', [260, 330, 300, 380], None, None),
 ('stat', 'phi1020/phi002/phi1020.phi002.perseus-lat2.xml', 'Statius', 'Silvae', 'poet', 8, 'Stat. Silv. ', [260, 330, 300], None, None),
 ('juv', 'phi1276/phi001/phi1276.phi001.perseus-lat2.xml', 'Juvenal', 'Saturae', 'poet', 8, 'Iuv. ', [260, 330, 300, 380, 320], None, None),
 ('mart', 'phi1294/phi002/phi1294.phi002.perseus-lat2.xml', 'Martial', 'Epigrammata', 'poet', 6, 'Mart. ', [260, 330, 300, 380], None, None),
 ('hore', 'phi0893/phi005/phi0893.phi005.perseus-lat2.xml', 'Horace', 'Epistulae', 'poet', 7, 'Hor. Ep. ', [260, 330, 300, 380], None, None),
 ('hors', 'phi0893/phi004/phi0893.phi004.perseus-lat2.xml', 'Horace', 'Sermones', 'poet', 7, 'Hor. S. ', [300, 380, 330], None, None),
 ('horc', 'phi0893/phi001/phi0893.phi001.perseus-lat2.xml', 'Horace', 'Carmina', 'poet', 7, 'Hor. C. ', [260, 330, 300], None, None),
 ('tib', 'phi0660/phi001/phi0660.phi001.perseus-lat2.xml', 'Tibullus', 'Elegiae', 'poet', 7, 'Tib. ', [260, 330, 300], None, None),
 ('prop', 'phi0620/phi001/phi0620.phi001.perseus-lat3.xml', 'Propertius', 'Elegiae', 'poet', 8, 'Prop. ', [260, 330, 300, 380], None, None),
 ('catul', 'phi0472/phi001/phi0472.phi001.perseus-lat2.xml', 'Catullus', 'Carmina', 'poet', 6, 'Catull. ', [260, 330, 300], None, None),
 ('lucr', 'phi0550/phi001/phi0550.phi001.perseus-lat1.xml', 'Lucretius', 'De rerum natura', 'poet', 8, 'Lucr. ', [260, 330, 300, 380, 320, 360], None, None),
 ('pl-aul', 'phi0119/phi003/phi0119.phi003.perseus-lat2.xml', 'Plautus', 'Aulularia', 'poet', 7, 'Pl. Aul. ', [300, 380, 330], None, None),
 ('pl-men', 'phi0119/phi010/phi0119.phi010.perseus-lat2.xml', 'Plautus', 'Menaechmi', 'poet', 7, 'Pl. Men. ', [300, 380, 330], None, None),
 ('pl-capt', 'phi0119/phi005/phi0119.phi005.perseus-lat2.xml', 'Plautus', 'Captivi', 'poet', 7, 'Pl. Capt. ', [300, 380], None, None),
 ('ter-ad', 'phi0134/phi006/phi0134.phi006.perseus-lat2.xml', 'Terence', 'Adelphoe', 'poet', 6, 'Ter. Ad. ', [300, 380, 330], None, None),
 ('ter-ph', 'phi0134/phi004/phi0134.phi004.perseus-lat2.xml', 'Terence', 'Phormio', 'poet', 6, 'Ter. Ph. ', [300, 380, 330], None, None),
 ('ter-and', 'phi0134/phi001/phi0134.phi001.perseus-lat2.xml', 'Terence', 'Andria', 'poet', 6, 'Ter. And. ', [300, 380], None, None),
 ('sen-med', 'phi1017/phi004/phi1017.phi004.perseus-lat2.xml', 'Seneca', 'Medea', 'poet', 8, 'Sen. Med. ', [280, 340], None, None),
 ('sen-thy', 'phi1017/phi008/phi1017.phi008.perseus-lat2.xml', 'Seneca', 'Thyestes', 'poet', 8, 'Sen. Thy. ', [280, 340], None, None),
 ('claud', 'stoa0089/stoa005/stoa0089.stoa005.perseus-lat2.xml', 'Claudian', 'De raptu Proserpinae', 'poet', 8, 'Claud. Rapt. ', [260, 330, 300], None, None),
 ('sil', 'phi1345/phi001/phi1345.phi001.perseus-lat2.xml', 'Silius Italicus', 'Punica', 'poet', 8, 'Sil. ', [260, 330, 300], None, None),
 ('valf', 'phi1035/phi001/phi1035.phi001.perseus-lat2.xml', 'Valerius Flaccus', 'Argonautica', 'poet', 8, 'Val. Fl. ', [260, 330], None, None),
 ('theb', 'phi1020/phi001/phi1020.phi001.perseus-lat2.xml', 'Statius', 'Thebais', 'poet', 8, 'Stat. Theb. ', [260, 330, 300], None, None),
 # ---- Church Fathers and late antiquity
 ('apol', 'stoa0275/stoa009/stoa0275.stoa009.perseus-lat2.xml', 'Tertullian', 'Apologeticum', 'fath', 7, 'Tert. Apol. ', [380, 450, 420, 480, 400], None, None),
 ('marc', 'stoa0275/stoa006/stoa0275.stoa006.opp-lat1.xml', 'Tertullian', 'Adversus Marcionem', 'fath', 8, 'Tert. Marc. ', [380, 450, 420], None, None),
 ('anim', 'stoa0275/stoa010/stoa0275.stoa010.opp-lat1.xml', 'Tertullian', 'De anima', 'fath', 8, 'Tert. An. ', [380, 450, 420], None, None),
 ('spect', 'stoa0275/stoa027/stoa0275.stoa027.perseus-lat2.xml', 'Tertullian', 'De spectaculis', 'fath', 7, 'Tert. Spect. ', [380, 450], None, None),
 ('nat', 'stoa0275/stoa002/stoa0275.stoa002.opp-lat1.xml', 'Tertullian', 'Ad nationes', 'fath', 7, 'Tert. Nat. ', [380, 450, 420], None, None),
 ('aug', 'stoa0040/stoa011/stoa0040.stoa011.perseus-lat2.xml', 'Augustine', 'Epistulae (selections)', 'fath', 7, 'Aug. Ep. ', [320, 400, 460, 380, 440, 420, 480], None, None),
 ('hier', 'stoa0162/stoa004/stoa0162.stoa004.perseus-lat2.xml', 'Jerome', 'Epistulae', 'fath', 7, 'Hier. Ep. ', [320, 400, 460, 380, 440], None, None),
 ('sid', 'stoa0261/stoa002/stoa0261.stoa002.perseus-lat1.xml', 'Sidonius Apollinaris', 'Epistulae', 'fath', 8, 'Sid. Ep. ', [320, 400, 460, 380, 440], None, None),
 ('boe', 'stoa0058/stoa001/stoa0058.stoa001.perseus-lat2.xml', 'Boethius', 'De consolatione philosophiae', 'fath', 8, 'Boeth. Cons. ', [300, 380, 330, 400], None, None),
 ('prud', 'stoa0238/stoa001/stoa0238.stoa001.perseus-lat2.xml', 'Prudentius', 'Peristephanon', 'fath', 8, 'Prud. Perist. ', [260, 330, 300], None, None),
 ('prudc', 'stoa0238/stoa004/stoa0238.stoa004.perseus-lat2.xml', 'Prudentius', 'Cathemerinon', 'fath', 8, 'Prud. Cath. ', [260, 330], None, None),
 ('prudp', 'stoa0238/stoa002/stoa0238.stoa002.perseus-lat2.xml', 'Prudentius', 'Psychomachia', 'fath', 8, 'Prud. Psych. ', [260, 330], None, None),
 ('ausonius', 'stoa0045/stoa011/stoa0045.stoa011.perseus-lat2.xml', 'Ausonius', 'Epistulae', 'fath', 8, 'Auson. Ep. ', [300, 380], None, None),
 ('min', 'stoa0203/stoa001/stoa0203.stoa001.perseus-lat2.xml', 'Minucius Felix', 'Octavius', 'fath', 7, 'Min. Fel. ', [380, 450, 420, 480], None, None),
 # ---- medieval
 ('bede', 'stoa0054/stoa006/stoa0054.stoa006.perseus-lat1.xml', 'Bede', 'Historia ecclesiastica gentis Anglorum', 'med', 7, 'Bede HE ', [330, 400, 460, 380, 440, 420, 480, 360, 450, 400], None, None),
]

def words(s): return len(s.split())
def norm(s): return re.sub(r'[^a-z]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode().replace('j', 'i').replace('v', 'u'))

def local(t): return t.split('}')[-1] if isinstance(t, str) else ''
def clean(el):
    out = []
    def rec(e):
        tag = local(e.tag)
        if not tag: return
        if tag in ('note', 'bibl', 'pb', 'del', 'sic', 'head', 'title', 'label', 'speaker', 'stage'): return
        if e.text: out.append(e.text)
        for c in e:
            rec(c)
            if c.tail: out.append(c.tail)
    rec(el)
    return re.sub(r'\s+', ' ', ''.join(out)).strip()

def units(fn):
    raw = open(B + fn, encoding='utf-8').read()
    raw = re.sub(r'<!DOCTYPE[^\[>]*(\[.*?\])?\s*>', '', raw, count=1, flags=re.S)   # TEI P4 files: drop the DTD
    raw = re.sub(r'&([A-Za-z][A-Za-z0-9]*);', lambda m: m.group(0) if m.group(1) in ('amp', 'lt', 'gt', 'quot', 'apos') else (html.unescape(m.group(0)) if html.unescape(m.group(0)) != m.group(0) else ' '), raw)
    raw = re.sub(r'<\?xml[^>]*\?>', '', raw, count=1)
    root = ET.fromstring(raw)
    body = root
    res = []
    def walk(e, cite):
        tag = local(e.tag)
        if not tag or tag == 'teiHeader': return
        n = e.get('n')
        if n and ((tag == 'div' and e.get('type') == 'textpart') or re.fullmatch(r'div[1-6]', tag)): cite = cite + [n]
        if tag in ('p', 'l'):
            tx = clean(e)
            if tx: res.append(('.'.join(c for c in cite if c != 'lyrics') + ('.' + n if tag == 'l' and n else ''), tx, tag))
            return
        for c in e: walk(c, cite)
    walk(body, [])
    return res

ABBR = re.compile(r'(?:^|\s)(?:[A-Z][a-z]{0,2}|[IVXLCDM]+|p|pl|tr|cos|coss|imp|sc|ser|id|kal|non|a|d|c|l|m|n|q|t|k|s)\.$')
def pieces(tx, tag):
    """verse lines stay whole; prose paragraphs are cut at sentence ends into lines of up to about 45 words"""
    if tag == 'l' or words(tx) <= 55: return [tx]
    sents = re.split(r'(?<=[.?!])\s+', tx); merged = []
    for s in sents:
        if merged and (ABBR.search(merged[-1]) or len(s) < 2): merged[-1] += ' ' + s
        else: merged.append(s)
    out = []; cur = ''
    for s in merged:
        if cur and words(cur) + words(s) > 55: out.append(cur); cur = s
        else: cur = (cur + ' ' + s).strip()
    if cur: out.append(cur)
    # a single huge sentence is kept as it is
    return out

# everything already in the app, to avoid repeating a passage
existing = ''
for fn in sorted(glob.glob(SITE + 'texts*.js')):
    if fn.endswith('texts5.js'): continue
    s = open(fn, encoding='utf-8').read()
    existing += ' ' + norm(' '.join(re.findall(r'"([^"]{20,})"', s) + re.findall(r"'([^']{20,})'", s)))
print('existing normalised chars', len(existing))

texts = []; report = []
for tid, fn, au, work, topic, base, pre, sizes, sel, skip in SRC:
    try: us = units(fn)
    except Exception as ex:
        print('FAIL', fn, ex); continue
    total = len(us)
    if sel: us = [u for u in us if re.search(sel, u[0])]
    if skip: us = [u for u in us if not re.search(skip, u[0])]
    ok = []
    for c, tx, tg in us:
        if re.search(r'[Ͱ-Ͽἀ-῿†]|\*|<|>|\[\s*\]|_{2,}|=', tx): continue
        if re.search(r'front|argument|subject|intro|praef\.?note', c, re.I): continue          # English introductions and cast lists
        if len(re.findall(r'\b(?:the|and|was|his|her|were|which|had|with|that|this|from|they)\b', tx.lower())) >= 3: continue
        tx = re.sub(r'\s*\d+\s*', ' ', tx).replace(' ,', ',').replace(' .', '.').strip()      # stray note numbers
        if not tx: continue
        if tg == 'p' and words(tx) < 4: continue
        n = norm(tx)
        if len(n) > 40 and n[:40] in existing and n[len(n) // 2:len(n) // 2 + 30] in existing: continue
        for p in pieces(tx, tg): ok.append((c, p, tg))
    i = 0; made = 0
    sizes = sizes[:max(1, round(len(sizes) * KEEP[topic]))]   # keep the library a reasonable size: fewer parts per work
    for k, sz in enumerate(sizes):
        cur = []; n = 0
        while i < len(ok) and n < sz:
            cur.append(ok[i]); n += words(ok[i][1]); i += 1
        if not cur or n < sz * 0.62: break
        lines = [[tx, '', (pre + c) if c else ''] for c, tx, tg in cur]
        sc = max(1, sum(len(re.findall(r'[.;:?!]', x[1])) or 1 for x in cur)); msl = n / sc
        gr = max(1, min(8, base + (1 if msl > 30 else -1 if msl < 8 else 0)))
        lv = (gr - 1) * 5 + 1 + min(4, int(msl / 8))
        first = ' '.join(lines[0][0].split()[:4])
        texts.append({'id': f'n-{tid}-{k+1}', 'gr': gr, 'lv': lv, 'track': topic if topic in ('hist', 'orat', 'poet', 'fath', 'med') else 'cla', 'topic': topic,
                      'author': au, 'work': f'{work}, part {k+1} ({n} words)', 'title': first + ' …',
                      'ed': 'Perseus Digital Library, canonical-latinLit (CC BY-SA). Text as in the edition named there; no English translation yet.',
                      'lines': lines, 'long': True})
        made += 1
    report.append((tid, total, len(ok), made))
tot = sum(r[3] for r in report)
from collections import Counter
print(Counter(t['topic'] for t in texts))
print('new readings', tot, 'words', sum(sum(words(l[0]) for l in t['lines']) for t in texts))
for r in report:
    want = max(1, round(len(next(s for s in SRC if s[0] == r[0])[7]) * KEEP[next(s for s in SRC if s[0] == r[0])[4]]))
    if r[3] < want: print('  short', r, 'wanted', want)
if DRY: sys.exit()
hdr = '/* Latinum · many more, and longer, readings from the Perseus canonical-latinLit TEI files (github.com/PerseusL/canonical-latinLit; CC BY-SA). No English translations yet. Built by tools/latin_more.py. */\n'.replace('PerseusL', 'PerseusDL')
open(OUT, 'w', encoding='utf-8').write(hdr + 'window.FONTES_TEXTS = (window.FONTES_TEXTS || []).concat(' + json.dumps(texts, ensure_ascii=False, separators=(',', ':')) + ');\n')
print('written', OUT)

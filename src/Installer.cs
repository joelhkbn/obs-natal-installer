using System;
using System.IO;
using System.Text;
using System.Diagnostics;
using System.Collections.Generic;
using System.Reflection;
using System.Security.Cryptography;
using System.Web.Script.Serialization;
using System.Windows.Forms;

[assembly: AssemblyVersion("3.0.1.0")]
[assembly: AssemblyFileVersion("3.0.1.0")]
[assembly: AssemblyTitle("Pasang Natal OBS")]

class Installer {
 const string Title="Natal OBS V3";
 static readonly string Here=AppDomain.CurrentDomain.BaseDirectory;
 static readonly string TestRoot=Path.Combine(Here,"Uji Natal OBS");
 static readonly UTF8Encoding Utf8=new UTF8Encoding(false);
 static readonly JavaScriptSerializer Json=new JavaScriptSerializer {MaxJsonLength=16777216};
 static bool test;
 static string Resource(string id){
  using(var s=Assembly.GetExecutingAssembly().GetManifestResourceStream(id))
  using(var r=new StreamReader(s,Utf8))return r.ReadToEnd();
 }
 static string Hash(string file){
  using(var h=SHA256.Create())using(var f=File.OpenRead(file))
  return BitConverter.ToString(h.ComputeHash(f)).Replace("-","");
 }
 static bool Running(){
  if(test)return File.Exists(Path.Combine(TestRoot,"terbuka"));
  return Process.GetProcessesByName("obs64").Length!=0||Process.GetProcessesByName("obs32").Length!=0;
 }
 static bool Installed(){
  if(test)return File.Exists(Path.Combine(TestRoot,"obs64.exe.simulasi"));
  foreach(var folder in new[]{Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86),Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData)})
   if(File.Exists(Path.Combine(folder,"obs-studio","bin","64bit","obs64.exe")))return true;
  if(MessageBox.Show("OBS Studio 64-bit tidak ditemukan di lokasi standar. Pasang dan jalankan OBS Studio terlebih dahulu. Jika sudah terpasang di lokasi lain, pilih obs64.exe sekarang. Lanjut memilih?",Title,MessageBoxButtons.YesNo)!=DialogResult.Yes)return false;
  using(var dialog=new OpenFileDialog {Filter="OBS Studio|obs64.exe",CheckFileExists=true,RestoreDirectory=true}){
   return dialog.ShowDialog()==DialogResult.OK&&Path.GetFileName(dialog.FileName).Equals("obs64.exe",StringComparison.OrdinalIgnoreCase);
  }
 }
 static int Result(int code,string msg){
  if(test)File.WriteAllText(Path.Combine(TestRoot,"hasil.txt"),msg,Utf8);
  else MessageBox.Show(msg,Title,MessageBoxButtons.OK,code==0?MessageBoxIcon.Information:MessageBoxIcon.Warning);
  return code;
 }
 static bool Collision(string scenes,string dest){
  if(File.Exists(dest)||Directory.Exists(dest))return true;
  foreach(var path in Directory.GetFiles(scenes,"*.json")){
   var scene=Json.Deserialize<Dictionary<string,object>>(File.ReadAllText(path));
   object name;
   if(scene==null||!scene.TryGetValue("name",out name))throw new InvalidDataException("Periksa dahulu koleksi "+Path.GetFileName(path));
   if(String.Equals(Convert.ToString(name).Trim(),Title,StringComparison.OrdinalIgnoreCase))return true;
  }return false;
 }
 static string Collection(string target,string stage){
  var j=Json.Deserialize<Dictionary<string,object>>(Resource("template"));
  int matched=0;
  foreach(Dictionary<string,object> source in (System.Collections.IEnumerable)j["sources"]){
   var options=(Dictionary<string,object>)source["settings"];
   object file;
   if(!options.TryGetValue("local_file",out file))continue;
   string name=(string)file;
   if(name!=Path.GetFileName(name)||!File.Exists(Path.Combine(stage,name)))throw new InvalidDataException("Sumber tidak lengkap.");
   options["local_file"]=Path.Combine(target,name).Replace((char)92,'/');matched++;
  }
  if(matched!=7)throw new InvalidDataException("Jumlah sumber tidak sesuai.");
  return Json.Serialize(j);
 }
 static int Install(){
  string local=test?Path.Combine(TestRoot,"Local"):Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
  string roaming=test?Path.Combine(TestRoot,"Roaming"):Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData);
  string scenes=Path.Combine(roaming,"obs-studio","basic","scenes");
  const string closed="OBS Studio sedang terbuka. Tutup OBS secara normal, lalu jalankan pemasang lagi.";
  const string exists="Koleksi atau folder Natal sudah ada. Pemasang berhenti tanpa menimpa apa pun. Periksa Scene Collection dan folder %LOCALAPPDATA%\\Natal OBS V3.";
  if(Running())return Result(4,closed);
  if(!Installed()||!Directory.Exists(scenes))return Result(3,"Diperlukan OBS Studio 64-bit untuk Windows. Buka OBS standar satu kali dengan akun Windows ini, tutup OBS, lalu ulangi pemasangan.");
  string target=Path.Combine(local,Title),dest=Path.Combine(scenes,"Natal_OBS_V3.json");
  if(Directory.Exists(target)||File.Exists(target)||Collision(scenes,dest))return Result(6,exists);
  if(!test&&MessageBox.Show("Tambahkan empat adegan sebagai koleksi baru di OBS Studio?\n\nFolder aset\n"+target+"\n\nProfil dan koleksi lama tidak diubah.",Title,MessageBoxButtons.OKCancel,MessageBoxIcon.Question)!=DialogResult.OK)return 2;
  string id=Guid.NewGuid().ToString("N"),stage=Path.Combine(local,"Natal-"+id),temp=Path.Combine(scenes,".Natal-"+id+".tmp");
  bool moved=false,committed=false;
  try{
   Directory.CreateDirectory(stage);
   var manifest=Json.Deserialize<Dictionary<string,string>>(Resource("manifest"));
   foreach(var pair in manifest){
    var copy=Path.GetFullPath(Path.Combine(stage,pair.Key));
    if(!copy.StartsWith(stage+Path.DirectorySeparatorChar,StringComparison.OrdinalIgnoreCase))throw new InvalidDataException("Jalur aset pemasang tidak valid.");
    using(var src=Assembly.GetExecutingAssembly().GetManifestResourceStream("payload."+pair.Key.Replace((char)92,'/'))){
     if(src==null)return Result(5,"Aset pemasang tidak lengkap. Unduh ulang EXE rilis asli.\n"+pair.Key);
     Directory.CreateDirectory(Path.GetDirectoryName(copy));
     using(var dst=new FileStream(copy,FileMode.CreateNew,FileAccess.Write,FileShare.None))src.CopyTo(dst);
    }
    if(!String.Equals(Hash(copy),pair.Value,StringComparison.OrdinalIgnoreCase))return Result(5,"Aset pemasang rusak. Unduh ulang EXE rilis asli.\n"+pair.Key);
   }
   string data=Collection(target,stage);
   if(Running())return Result(4,closed);
   if(Collision(scenes,dest)||Directory.Exists(target))return Result(6,exists);
   File.WriteAllText(temp,data,Utf8);
   if(File.ReadAllText(temp)!=data)throw new IOException("Verifikasi koleksi gagal.");
   Directory.Move(stage,target);moved=true;
   if(Running())return Result(4,closed);
   File.Move(temp,dest);committed=true;
  }finally{
   if(File.Exists(temp))File.Delete(temp);
   if(!committed){
    string own=moved?target:stage;
    if(Directory.Exists(own))Directory.Delete(own,true);
   }
  }
  int status=Result(0,"Pemasangan selesai.\n\n1. Buka OBS Studio dan pilih Scene Collection → "+Title+".\n2. Pada Pembacaan Firman, atur HDMI Firman dan Kamera Firman USB secara terpisah, tekan Activate bila perlu dan nyalakan ikon mata.\n3. Buka grup Lower Third di Sources dan klik dua kali Nama dan Jabatan.\n\n"+target+"\n\nPeriksa audio di OBS sebelum siaran.");
  if(!test)try{Process.Start(new ProcessStartInfo("explorer.exe","\""+target+"\""){UseShellExecute=true});}catch{}
  return status;
 }
 [STAThread] static int Main(string[] args){
  test=args.Length==1&&args[0]=="--uji";
  if(test&&!Directory.Exists(TestRoot))return 8;
  if(!test&&args.Length!=0)return 8;
  try{Application.EnableVisualStyles();return Install();}
  catch(Exception e){return Result(9,"Pemasangan gagal. Periksa izin folder, ruang penyimpanan dan berkas EXE rilis asli.\n"+e.Message);}
 }
}

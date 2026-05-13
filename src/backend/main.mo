import List "mo:core/List";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Map "mo:core/Map";
import Int "mo:core/Int";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";

actor {
  // Include components
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  // Types
  public type FileMetadata = {
    id : Text;
    owner : Principal;
    name : Text;
    fileType : Text;
    size : Nat;
    timestamp : Time.Time;
    node : Text;
    chunks : Nat;
    downloadCount : Nat;
    blob : Storage.ExternalBlob;
  };

  public type StorageNode = {
    id : Text;
    capacity : Nat;
    used : Nat;
    status : Text;
    lastChecked : Time.Time;
  };

  public type ActivityEntry = {
    action : Text;
    fileId : Text;
    fileName : Text;
    node : Text;
    status : Text;
    timestamp : Time.Time;
  };

  public type Analytics = {
    totalFiles : Nat;
    totalStorage : Nat;
    activeNodes : Nat;
    imageFiles : Nat;
    documentFiles : Nat;
    videoFiles : Nat;
    archiveFiles : Nat;
    downloads : Nat;
  };

  public type UserProfile = {
    name : Text;
  };

  module Node {
    public func compare(a : StorageNode, b : StorageNode) : Order.Order {
      Text.compare(a.id, b.id);
    };
  };

  // State
  let files = Map.empty<Text, FileMetadata>();
  let nodes = Map.empty<Text, StorageNode>();
  let activityLog = List.empty<ActivityEntry>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // User profile functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Core functionality
  public query ({ caller }) func getNodes() : async [StorageNode] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view storage nodes");
    };
    nodes.values().toArray();
  };

  public query ({ caller }) func getUserFiles() : async [FileMetadata] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can list files");
    };
    let fileList = List.empty<FileMetadata>();
    for (file in files.values()) {
      if (file.owner == caller) {
        fileList.add(file);
      };
    };
    fileList.toArray();
  };

  public query ({ caller }) func getFile(id : Text) : async FileMetadata {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view files");
    };
    switch (files.get(id)) {
      case (?file) {
        if (file.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own files");
        };
        file;
      };
      case (null) { Runtime.trap("File not found") };
    };
  };

  public query ({ caller }) func getAnalytics() : async Analytics {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view analytics");
    };
    var storage = 0;
    var images = 0;
    var docs = 0;
    var videos = 0;
    var archives = 0;
    var downloads = 0;
    var activeNodes = 0;

    for (file in files.values()) {
      storage += file.size;
      downloads += file.downloadCount;
      switch (file.fileType) {
        case ("image") { images += 1 };
        case ("document") { docs += 1 };
        case ("video") { videos += 1 };
        case ("archive") { archives += 1 };
        case (_) {};
      };
    };

    for (node in nodes.values()) {
      if (node.status == "online") { activeNodes += 1 };
    };

    {
      totalFiles = files.size();
      totalStorage = storage;
      activeNodes;
      imageFiles = images;
      documentFiles = docs;
      videoFiles = videos;
      archiveFiles = archives;
      downloads;
    };
  };

  public query ({ caller }) func getRecentActivity() : async [ActivityEntry] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view activity");
    };
    let finalLog = List.empty<ActivityEntry>();
    var size = 0 : Nat;

    switch (activityLog.last()) {
      case (null) { return [] };
      case (?mostRecent) {
        finalLog.add(mostRecent);
        size += 1;
      };
    };

    let logIter = activityLog.values();

    while (size < 20) {
      switch (logIter.next()) {
        case (null) { return finalLog.toArray() };
        case (?entry) {
          finalLog.add(entry);
          size += 1;
        };
      };
    };
    finalLog.toArray();
  };

  // Simulate node health check/init
  public shared ({ caller }) func checkNodeHealth() : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can run this function");
    };

    let nodeId = "Node" # nodes.size().toText();
    let isUp = nodes.size() % 2 == 0;
    var status = "offline";
    if (isUp) { status := "online" };

    nodes.add(
      nodeId,
      {
        id = nodeId;
        capacity = 100_000;
        used = 0;
        status;
        lastChecked = Time.now();
      },
    );
  };

  // Upload and activity tracking functions
  public shared ({ caller }) func addFile(file : FileMetadata) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can upload files");
    };
    if (file.owner != caller) {
      Runtime.trap("Unauthorized: Cannot upload files for other users");
    };
    files.add(file.id, file);
    trackActivity("upload", file, "success");
  };

  public shared ({ caller }) func fileDownloaded(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can download files");
    };
    switch (files.get(id)) {
      case (?file) {
        let updatedFile = { file with downloadCount = file.downloadCount + 1 };
        files.add(id, updatedFile);
        trackActivity("download", updatedFile, "success");
      };
      case (null) {};
    };
  };

  public shared ({ caller }) func deleteFile(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete files");
    };
    switch (files.get(id)) {
      case (?file) {
        if (file.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only delete your own files");
        };
        files.remove(id);
        trackActivity("delete", file, "success");
      };
      case (null) {};
    };
  };

  func trackActivity(action : Text, file : FileMetadata, status : Text) {
    let newEntry : ActivityEntry = {
      action;
      fileId = file.id;
      fileName = file.name;
      node = file.node;
      status;
      timestamp = Time.now();
    };

    activityLog.add(newEntry);
  };

  // For migration: add default nodes
  public shared ({ caller }) func initializePersistentState() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can run this function");
    };

    let initialNodes = [
      {
        id = "Node A";
        capacity = 100_000;
        used = 0;
        status = "offline";
        lastChecked = Time.now();
      },
      {
        id = "Node B";
        capacity = 500_000;
        used = 50_000;
        status = "online";
        lastChecked = Time.now();
      },
      {
        id = "Node C";
        capacity = 200_000;
        used = 12_000;
        status = "online";
        lastChecked = Time.now();
      },
    ];

    for (node in initialNodes.values()) {
      nodes.add(node.id, node);
    };
  };
};

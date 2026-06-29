// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract BlockInventory {
    address public admin;

    enum AssetStatus { TERSEDIA, DIPINJAM, RUSAK }

    struct Asset {
        uint256 id;
        string name;
        AssetStatus status;
        string currentBorrower; 
        uint256 borrowTimestamp;
        uint256 rentDuration;
        string imageUrl; // FITUR BARU: Menyimpan string URL Gambar langsung di Blockchain
    }

    mapping(uint256 => Asset) public assets;
    uint256 public assetCount;

    event AssetAdded(uint256 id, string name, string imageUrl);
    event AssetBorrowed(uint256 id, string borrower, uint256 timestamp, uint256 durationDays);
    event AssetReturned(uint256 id, string borrower, uint256 timestamp);
    event AssetDamaged(uint256 id, string reason);
    event AssetRepaired(uint256 id); 

    modifier onlyAdmin() {
        require(msg.sender == admin, "Akses Ditolak: Anda bukan Admin!");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    // UPDATE: Menambahkan parameter _imageUrl
    function addAsset(string memory _name, string memory _imageUrl) public onlyAdmin {
        assetCount++;
        assets[assetCount] = Asset(assetCount, _name, AssetStatus.TERSEDIA, "", 0, 0, _imageUrl);
        emit AssetAdded(assetCount, _name, _imageUrl);
    }

    function borrowAsset(uint256 _id, string memory _borrowerKtp, uint256 _durationDays) public onlyAdmin {
        require(assets[_id].id != 0, "Aset tidak ditemukan");
        require(assets[_id].status == AssetStatus.TERSEDIA, "Aset sedang tidak tersedia");

        assets[_id].status = AssetStatus.DIPINJAM;
        assets[_id].currentBorrower = _borrowerKtp;
        assets[_id].borrowTimestamp = block.timestamp;
        assets[_id].rentDuration = _durationDays;

        emit AssetBorrowed(_id, _borrowerKtp, block.timestamp, _durationDays);
    }

    function returnAsset(uint256 _id) public onlyAdmin {
        require(assets[_id].status == AssetStatus.DIPINJAM, "Aset tidak sedang dipinjam");

        string memory borrower = assets[_id].currentBorrower;
        assets[_id].status = AssetStatus.TERSEDIA;
        assets[_id].currentBorrower = "";
        assets[_id].borrowTimestamp = 0;
        assets[_id].rentDuration = 0;

        emit AssetReturned(_id, borrower, block.timestamp);
    }

    function markAsDamaged(uint256 _id, string memory _reason) public onlyAdmin {
        assets[_id].status = AssetStatus.RUSAK;
        emit AssetDamaged(_id, _reason);
    }

    function repairAsset(uint256 _id) public onlyAdmin {
        require(assets[_id].status == AssetStatus.RUSAK, "Aset tidak dalam status rusak");
        assets[_id].status = AssetStatus.TERSEDIA;
        assets[_id].currentBorrower = ""; 
        assets[_id].rentDuration = 0;     
        emit AssetRepaired(_id); 
    }
}